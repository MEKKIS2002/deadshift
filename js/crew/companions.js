function issueOrder(i,order){
 if(mode!=='inventory')return
 let home=inside(p.x,p.y)
 for(let b of p.crewBots)if(b&&(i===-1||i===b.i)){
 if(order==='fortify'&&(!home||b.i!==2))continue
 if(['stay','follow','guard','recall'].includes(order))dropDelivery(b)
 Object.assign(b,{order,fetch:null,focus:null,working:null,goal:null,task:'idle',digging:0,route:null,wait:0,planAt:0,scanHome:0,nextJob:0,home:null,lostSince:null,tryEntry:0,
 post:order==='fortify'?{home,x:p.x,y:p.y}:null})
 }
 playFX('snap',.25);crewPage()
}
function crewPage(shop=false,note=''){
 if(mode!==(shop?'trade':'inventory'))return
 let count=p.crewBots.filter(Boolean).length,home=inside(p.x,p.y),money=n=>n.toLocaleString('en-US')
 function card(row,i){
 let bench=p.benchCrew?.[i]
 if(!shop&&bench)return `<div class="unit" style="--accent:${['#ffc378','#74dfd5','#adc7ff'][i]}">
 <div class="unitArt"><span>0${i+1} / ${['Retriever','Air support','Engineer'][i]}</span><img src="${crewPortrait(i)}"></div>
 <div class="unitName">${row[0][0]}<b>Benched</b></div><div class="brief">Only one companion can be out with you at a time.</div>
 <button class="order" style="flex:0 0 auto;height:auto" onclick="equipCrew(${i})"><span>Equip ${row[0][0]} <b>○</b></span><small>Sends the current companion back to base.</small></button></div>`
 let b=p.crewBots[i]||(shop?bench:null),name=row[0][0],current=b?.order||'auto'
 let actions=[...orders[i],['follow','Follow only',['No collecting or digging.','No shooting or decoys.','No construction or repairs.'][i]]]
 if(!i)actions.push(['stay','Stay','Hold position'],['guard','Guard','Stay close and warn'],['recall','Return','Come back, then resume'])
 function button(k){
 let [label,price,desc]=row[k],owned=b?.[k],off=owned||(!b&&k)||price>p.coins
 return `<button class="purchase ${!k?'hire':''}" ${off?'disabled':''} onclick="recruit(${i},${k})"><span>${k?label:owned?'Recruited':'Recruit '+name}<b>${owned?'✓ Owned':'◈ '+money(price)}</b></span>${k?'<small>'+desc+'</small>':''}</button>`
 }
 let status=shop?(b?'Recruited':'Available'):!b?'Not recruited':actions.find(q=>q[0]===current)[1]
 return `<div class="unit" style="--accent:${['#ffc378','#74dfd5','#adc7ff'][i]}">
 <div class="unitArt"><span>0${i+1} / ${['Retriever','Air support','Engineer'][i]}</span><img src="${crewPortrait(i)}"></div>
 <div class="unitName">${name}<b>${status}</b></div>
 ${shop?`<div class="brief">${row[0][2]}</div>${button(0)}${button(1)}${button(2)}`:
 b?`<div class="brief">${b.post?'Stationed at '+(b.post.home.name||'assigned building')+' · '+Math.round(dist(p,b))+' px away':row.slice(1).filter((q,k)=>b[k+1]).map(q=>q[0]).join('  /  ')||'Base abilities'}</div>${!i?'<div class="scoutOrders">':''}${actions.map(([id,title,text])=>{
 let off=id==='fortify'&&!home
 return `<button class="order" aria-pressed="${current===id}" onclick="issueOrder(${i},'${id}')" ${off?'disabled':''}><span>${title} <b>${current===id?'●':'○'}</b></span><small>${off?(b.post?'Active until recalled.':'Enter a building to assign a post.'):text}</small></button>`
 }).join('')}${!i?'</div>':''}`:`<div class="unhired">${row[0][2]}<br><br>Hire at the safehouse quartermaster</div>`}
 </div>`
 }
 screen(shop?'trade':'inventory',`<div class="locker operations">
 <div class="rail"><strong>${shop?'Night Exchange':'Inventory'}</strong>
 <span style="color:#ffd178">◈ ${money(p.coins)}</span>
 <button onclick="inventory(${shop})">${shop?'Sell items':'Equipment'}</button><button class="selected">Companions</button>
 <button onclick="play()">Esc ×</button></div>
 <div class="dispatch"><b>${shop?'RECRUITMENT':'SQUAD ORDERS'} &nbsp; / &nbsp; ${count} OF 1 EQUIPPED</b>
 ${shop?`<span>${note||'Recruit a companion to unlock its upgrades.'}</span>`:`<button onclick="issueOrder(-1,'follow')" ${count?'':'disabled'}>All follow only</button><button onclick="issueOrder(-1,'auto')" ${count?'':'disabled'}>Resume all duties</button>`}</div>
 <div class="roster">${recruits.map(card).join('')}</div>
 </div>`)
 if(!shop)refreshPanel=()=>{if(inside(p.x,p.y)!==home)crewPage()}
}
// Route to the assigned building even if the player has already left it.
function enterPost(b){
 if(time>=(b.tryEntry||0)){
 b.tryEntry=time+1
 b.entry=crewClear(b,b.post)?[b.post]:raidPath(b,b.post,crewClear)
 }
 while(b.entry?.length&&dist(b,b.entry[0])<7)b.entry.shift()
 b.goal=b.entry?.[0];b.task='return'
 if(b.goal&&!crewClear(b,b.goal))b.goal=null
 return !b.goal
}

function joinCrew(i){return p.crewBots[i]??={i,rank:crewRank(i),order:"auto",0:true,x:p.x,y:p.y,a:0,next:time+1,dig:time+41,shield:0,lure:time+10}}
// Only one companion is out with you; the rest wait on the bench with their upgrades.
function benchCrew(i){
 let b=p.crewBots[i];if(!b)return
 if(typeof dropDelivery==='function')dropDelivery(b)
 b.post=null;b.order='auto';(p.benchCrew??={})[i]=b;p.crewBots[i]=undefined
}
function equipCrew(i){
 let b=p.benchCrew?.[i];if(!b)return
 for(let j=0;j<p.crewBots.length;j++)if(p.crewBots[j]&&j!==i)benchCrew(j)
 delete p.benchCrew[i];Object.assign(b,{x:p.x,y:p.y,goal:null,task:null,entry:null});p.crewBots[i]=b
 playFX('snap',.35);if(mode==='inventory')crewPage()
}
function recruit(i,k){
 let [name,cost]=recruits[i][k],b=p.crewBots[i]||p.benchCrew?.[i]
 // Companions are now hired in the safehouse (see meta/safehouse.js).
 if(mode!=='trade'||p.coins<cost||(k?!b||b[k]:!!b))return
 p.coins-=cost
 if(!k){for(let j=0;j<p.crewBots.length;j++)if(p.crewBots[j])benchCrew(j);b=joinCrew(i)}
 b[k]=true;playFX('coin',.5);crewPage(true,k?name+' installed on '+recruits[i][0][0]:name+' joined your squad')
}
// Short, shared breadcrumbs let companions follow the actual route around corners.
function crewClear(a,q){
 return !blocked(q.x,q.y,10)&&line(a,q)&&clearRoute(a,q)
}
function crewTrail(){
 let trail=p.crewTrail??=[]
 if(!trail.length||dist(trail[0],p)>12){
 if(trail.length&&dist(trail[0],p)>80)trail.length=0
 trail.unshift({x:p.x,y:p.y})
 if(trail.length>40)trail.pop()
 }
}
function crewPoint(b,angle,r){
 return {x:p.x+Math.cos(angle)*r,y:p.y+Math.sin(angle)*r}
}
function patrolPoint(b,recall=false){
 let heading=p.walking?p.heading:p.a||0,side=b.i===1?1:-1
 let bearing=heading+[0,1.5,-1.95][b.i]+rnd(1.8)-.9
 if(!p.walking)bearing=rnd(pi*2)
 let best,score=-Infinity
 for(let n=0;n<15;n++){
 let a=bearing+side*n*2.4,r=((b.order==='search'?[146,110,81]:[95,110,81])[b.i]+rnd(55))*(n<8?1:n<12?.66:.37)
 let q=crewPoint(b,a,r)
 if(b.i===2&&b.home&&b.inHouse&&inside(q.x,q.y)!==b.home)continue
 if(!crewClear(p,q)||!recall&&!crewClear(b,q))continue
 let value=r*.43+Math.cos(a-bearing)*24+rnd(23)
 let step=dist(q,b)
 if(step<56)value-=60
 if(step>180)value-=.45*(step-180)
 if(p.walking)value+=Math.cos(a-heading)*42
 
 for(let other of p.crewBots)if(other&&other!==b)value-=Math.max(0,96-dist(other.goal||other,q))
 for(let m of z)if(Math.abs(q.x-m.x)<94&&Math.abs(q.y-m.y)<94)value-=Math.max(0,94-dist(q,m))
 // Prefer routes around the survivor to crossings through their feet.
 let dx=q.x-b.x,dy=q.y-b.y,k=clamp(((p.x-b.x)*dx+(p.y-b.y)*dy)/(step*step||1),0,1)
 if(Math.hypot(b.x+k*dx-p.x,b.y+k*dy-p.y)<39)value-=88
 if(value>score){best=q;score=value}
 }
 return best
}
function dropDelivery(b){
 if(!b?.cargo)return
 drops.push({...b.cargo,x:b.x,y:b.y,pull:0,height:0,vz:0})
 b.cargo=null
}
function bringLoot(b){
 let q=b.cargo
 if(dist(b,p)>32||!clearRoute(b,p)||!line(b,p))return
 let space=q.kind==='ammo'?roomFor(q):q.kind==='hp'?p.max-p.h:Infinity
 let n=Math.min(q.n,Math.max(0,space))
 if(n>0)grab({...q,n,fromContainer:true})
 q.n-=n
 if(q.n>0)dropDelivery(b)
 b.cargo=b.goal=null;b.planAt=0;b.next=time+.24
}

function scoutFind(b){
 let target=null,score=Infinity
 for(let q of drops){
 if(q.vz||q.toss||q.ignored||dist(q,p)>(b.rank>=4?1.4:1)*(b.order==='search'?(b[2]?355:245):(b[2]?225:130)))continue
 if(q.kind==='hp'?p.h>=p.max:q.kind==='ammo'?roomFor(q)<q.n:!['scrap','cash'].includes(q.kind))continue
 let cost=dist(b,q)-(q.kind==='hp'&&p.h<p.max*.6?130:q.kind==='scrap'?22:0)-(q===b.fetch?44:0)
 if(cost<score&&crewClear(b,q)&&clearRoute(p,q)){target=q;score=cost}
 }
 return target
}
function crewPlan(b,d){
 let connected=crewClear(b,p),i=b.i
 b.planAt=time+.16+rnd(.08)
 if(!connected){
 b.lostSince??=time
 b.fetch=null;b.task='return'
 b.goal=p.crewTrail.find(q=>dist(b,q)>8&&crewClear(b,q))
 if(!b.goal&&!blocked(b.x,b.y,10)){
 // Look for a corner that connects the two sides of a short obstruction.
 let best=420
 for(let q of nodes){
 if(Math.abs(q.x-b.x)>212||Math.abs(q.y-b.y)>212)continue
 let cost=dist(b,q)+dist(p,q)
 if(cost<best&&dist(b,q)>10&&crewClear(b,q)&&crewClear(p,q)){best=cost;b.goal=q}
 }
 }
 if(time-b.lostSince>3.5&&(d>300||!clearSight(b)||blocked(b.x,b.y,10))){
 let q=patrolPoint(b,true)
 if(q){b.x=q.x;b.y=q.y;b.speed=0;b.goal=null;b.lostSince=null}
 }
 return
 }
 b.lostSince=null
 if(b.cargo){b.task='return';b.goal=p;return}
 if(b.order==='recall'&&d<38)b.order='auto'
 if(b.order==='guard'||b.order==='recall'||!i&&b.rank>=3&&!b.rescued&&p.h<=p.max*.25){
  b.task='return';b.goal=d>32?p:null;return
 }
 if(b.order==='follow'){b.task='return';b.goal=d>80?crewPoint(b,Math.atan2(b.y-p.y,b.x-p.x),58):null;return}
 let job
 if(!i){
 b.fetch=d<(b.rank>=4?1.4:1)*(b.order==='search'?370:235)?scoutFind(b):null
 job=b.fetch
 }
 if(job){b.task=i?'repair':'fetch';b.goal=job;return}
 let crowded=d<54||p.crewBots.some(o=>o&&o!==b&&dist(o,b)<33)
 let moving=p.walking&&Math.cos(Math.atan2(b.y-p.y,b.x-p.x)-p.heading)<-.1
 if(b.task==='roam'&&b.goal&&dist(b,b.goal)<9){
 b.task='idle';b.goal=null;b.wait=time+.55+rnd(i===1?1.1:2.1);b.look=b.a+rnd(1.8)-.9
 }
 if(!crowded&&d<(b.order==='search'?240:176)&&!moving){
 if(b.task==='idle'&&time<b.wait)return
 if(b.task==='roam'&&b.goal&&time<b.until&&dist(p,b.goal)<(b.order==='search'?238:178)&&crewClear(b,b.goal))return
 }
 b.goal=patrolPoint(b)
 b.task='roam';b.until=time+2.7+rnd(1.2)
 if(!b.goal&&d>65&&!(b.i===2&&b.home&&b.inHouse)){b.task='return';b.goal={x:p.x,y:p.y}}
}
function moveCrew(b,dt){
 let d=dist(b,p)
 if(b.i===1)return kiteOrbit(b,dt)
 if(b.i===2&&b.order!=='follow'&&axleDuty(b,dt))return
 if(!b.route&&!b.post&&(!b.planAt||time>=b.planAt))crewPlan(b,d)
 let q=b.goal,r=q?dist(b,q):0,i=b.i
 let speed=[85,102,69][i]
 if(b.task==='fetch'||b.cargo)speed=193
 if(b.task==='repair')speed=110
 if(!b.route&&(p.walking||b.task==='return'||d>172))speed=Math.max(speed,Math.min(297,128+d*.92))
 let want=r<5?0:Math.min(speed,Math.sqrt((r-4)*1400))
 b.speed=(b.speed||0)+clamp(want-(b.speed||0),-900*dt,635*dt)
 let a=r>5?Math.atan2(q.y-b.y,q.x-b.x):b.look??b.a
 if(!i&&b.digging>time){b.speed=0;return}
 turnToward(b,a,dt,i===2?7:11)
 if(r<=5)return
 let step=Math.min(r,b.speed*dt),x=b.x+(q.x-b.x)*step/r,y=b.y+(q.y-b.y)*step/r
 if(blocked(x,y,10)||!clearRoute(b,{x,y})){
 b.goal=null;b.planAt=time+.07;b.speed=0;return
 }
 b.x=x;b.y=y;b.stride=(b.stride||0)+step*.16
}

function kiteOrbit(b,dt){
 b.phase=(b.phase??-1.3)+dt*(.64+.115*Math.sin(time*.72)+.06*Math.sin(time*1.43))
 let a=b.phase,r=88+13*Math.sin(time*.83)+6*Math.cos(time*.32)
 // Fly above low cover. Compress the orbit against walls and closed doors.
 let clear=q=>!highBlocked(q.x,q.y)&&line(p,q,0,eyeLevel)&&clearRoute(p,q)
 if(!clear(crewPoint(b,a,r))){
 let lo=0,hi=r
 for(let j=0;j<5;j++){let mid=(lo+hi)/2;if(clear(crewPoint(b,a,mid)))lo=mid;else hi=mid}
 r=Math.max(0,lo-6)
 }
 b.radius=Math.min(r,(b.radius||0)+dt*114)
 let q=crewPoint(b,a,b.radius)
 b.x=q.x;b.y=q.y
 turnToward(b,b.focus?.h>0?Math.atan2(b.focus.y-b.y,b.focus.x-b.x):a+pi/2,dt,7)
}
function axleNeed(b,g){
 if(g.cell||g.glass||g.repairAfter>time)return 0
 let max=gateMax(g),hp=g.wood?g.leaf:g.h
 if(hp<max)return hp?2-hp/max+(g.hot>0?.6:0):.68
 if(!g.wood&&g.wasDoor&&b[2]&&time>=(b.tryDoor||0))return .5
 return !g.wood&&b[1]&&time>=b.shield?.4:0
}
function axlePlan(b,home,workOnly=false){
 let jobs=[]
 for(let g of doors){
 if(home?(g.x<home.x-2||g.y<home.y-2||g.x>home.x+home.w+2||g.y>home.y+home.h+2):dist(p,g)>180)continue
 let need=axleNeed(b,g)
 if(!need)continue
 for(let s of [-32,32]){
 let q={x:g.x+(g.v?s:0),y:g.y+(g.v?0:s),gate:g}
 if(blocked(q.x,q.y,10)||inside(q.x,q.y)!==home||!line(q,g,0,eyeLevel)||!clearRoute(q,g,g))continue
 q.priority=need*260-dist(q,b)*.43
 jobs.push(q)
 }
 }
 jobs.sort((a,c)=>c.priority-a.priority)
 function route(q){
 if(crewClear(b,q))return [q]
 if(!home)return
 return raidPath(b,q,(a,v)=>inside(v.x,v.y)===home&&crewClear(a,v))
 }
 for(let q of jobs.slice(0,6)){
 let path=route(q)
 if(path)return path
 }
 if(home&&!workOnly)for(let q of roomSweep(home).slice(0,4)){
 if(dist(b,q)<72)continue
 let path=route(q)
 if(path)return path
 }
}
function axleRepair(b,g,dt){
 if(g.cell||g.glass||g.repairAfter>time){b.working=null;b.workTime=0;return false}
 let hp=g.wood?g.leaf:g.h,max=gateMax(g)
 if(!hp&&[p,...z].some(m=>overlapsGate(g,m.x,m.y)))return false

 if(!g.wood&&g.wasDoor&&b[2]&&time>=(b.tryDoor||0)){
 b.tryDoor=time+14
 if(rnd(1)<.36){g.protectedUntil=0;g.wood=true;g.h=g.leaf=Math.max(1,hp);g.reinforced=false;g.wasDoor=false;g.paid=0;max=gateMax(g);hp=g.h}
 }
 if(!g.wood&&b[1]&&time>=b.shield&&g.h){g.protectedUntil=time+60;b.shield=time+180}
 if(hp>=max)return false
 b.working=g
 b.workTime=(b.workTime||0)+dt*(b.rank>=3?1.2:1)
 if(b.workTime>=.4){
 b.workTime-=.4
 let level=wearStage(g),n=Math.min(max,hp+Math.round((g.wood?12:6)*(b.rank>=4?2:b.rank>=2?1.25:1)))
 if(g.wood)g.leaf=n
 if(!g.wood||g.h)g.h=n
 if(!hp||level!==wearStage(g)){lampRevision++;lastShadow=''}
 if(dist(p,b)<280)playFX('wood1',.2,g,.92+rnd(.2))
 }
 return true
}
function axleDuty(b,dt){
 if(time>=(b.scanHome||0)){
 b.scanHome=time+.24
 let home=b.post?.home||inside(p.x,p.y)
 if(home!==b.home){b.route=null;b.home=home;b.nextJob=0;b.goal=null;b.planAt=0}
 b.inHouse=inside(b.x,b.y)===home
 if(b.inHouse)b.entry=null
 }
 let home=b.home
 if(b.post&&!b.inHouse)return enterPost(b)
 if(!b.inHouse||(!home&&dist(p,b)>218)){b.route=null;b.working=null;return false}
 if(b.route&&!b.route.at(-1).gate&&time>=(b.checkWork||0)){
 b.checkWork=time+1
 let path=axlePlan(b,home,true)
 if(path)b.route=path
 }
 if(!b.route&&time>=(b.nextJob||0)){
 b.route=axlePlan(b,home);b.nextJob=time+.95
 b.workTime=0;b.speed=0
 }
 let route=b.route
 if(!route?.length)return !!b.post
 let q=route[0],d=dist(b,q)
 b.goal=q;b.task='patrol';b.working=null
 if(d<6){
 b.speed=0
 if(route.length>1){route.shift();return true}
 let g=q.gate
 if(g&&dist(b,g)<40&&clearRoute(b,g,g)&&line(b,g,0,eyeLevel)){
 turnToward(b,Math.atan2(g.y-b.y,g.x-b.x),dt,11)
 if(axleRepair(b,g,dt))return true
 }
 b.route=b.goal=null;b.nextJob=time+(g?.35:1+rnd(1.5));b.wait=b.nextJob;b.task='idle'
 return true
 }
 if(!crewClear(b,q)){b.route=b.goal=null;b.nextJob=time+.3;return true}
 return false
}

function companionTick(dt){
 if(!p.crewBots.length)return
 crewTrail()
 for(let b of p.crewBots)if(b){
 let i=b.i
 if(!i){
  scoutDuty(b)
  if(b.order==='stay'){b.speed=0;continue}
 }
 moveCrew(b,dt);if(i===2)b.extend=clamp((b.extend||0)+(b.working?dt:-dt)*3.5,0,1)
 if((!i&&(b.order==='guard'||b.order==='recall'))||b.order==='follow'||i===1&&keys.shift){b.focus=null;continue}
 if(b.cargo){bringLoot(b);continue}







 if(b.next>time)continue
 b.next=time+.2
 if(!i){
 if(b[1]&&time>b.dig){
 b.dig=time+40+rnd(45);b.digging=time+.8
 if(p.h<p.max*.65)scatter(b,'hp',15)
 else if(p.main!=null&&p.reserve[p.main]<reserveMax(p.main)*.35)scatter(b,'ammo',16,1)
 else if(p.side!=null&&p.reserve[p.side]<80)scatter(b,'ammo',18,0)
 else scatter(b,'scrap',2)
 }
 if(b.fetch&&drops.includes(b.fetch)&&!b.fetch.ignored&&dist(b,b.fetch)<18&&clearRoute(p,b.fetch)&&crewClear(b,b.fetch)&&!(b.fetch.kind==='hp'&&p.h>=p.max||b.fetch.kind==='ammo'&&roomFor(b.fetch)<b.fetch.n)){b.cargo=b.fetch;drops.splice(drops.indexOf(b.fetch),1);b.fetch=b.goal=null;b.planAt=0}

 }else if(i===1){
 let near=z.filter(m=>m.h>0&&(b.order!=='guard'||dist(m,p)<125)&&!m.rise&&dist(b,m)<(b.rank>=3?315:275)&&clearSight(m)&&line(b,m,0,eyeLevel)&&clearRoute(b,m)).sort((a,c)=>dist(b,a)-dist(b,c))
 if(!near.length){b.focus=null;continue}
 let m=b.focus=near.reduce((a,n)=>dist(n,p)<dist(a,p)?n:a)

 if(b[1]&&near.length>2&&time>b.lure){
 deployed.push({x:m.x,y:m.y,sx:b.x,sy:b.y,age:0,travel:.36,duration:3,i:3,lure:true,pulse:0,live:false});b.lure=time+52
 }
 b.next=time+(b[2]?.85:1.3)*(b.rank>=4?.8:1)
 traces.push({x:b.x,y:b.y,u:m.x,v:m.y,col:'#82e4ff',start:time,life:.09})
 hurt(m,b.rank>=2?20:15,false,{u:m.y-b.y,v:m.x-b.x,force:15});startTrip(m,true);playFX('snap',.34,b)
 }










 }
}
function roomFor(q){
 const i=q.slot?p.main:p.side
 if(i==null)return Infinity
 const space=Math.max(0,reserveMax(i)-p.reserve[i])
 // Four retained rounds allow one extra converted round.
 return converting(q)?space+Math.min(otherSpace(q),Math.floor((space+(p.convertCarry||0))/4)):space
}
// Scout faces right. Keep the plume and head separate for wagging and sniffing.
let scoutTiles
function scoutCoat(){
 const colors={k:'#211e23',b:'#704331',r:'#a66239',t:'#cd8951',g:'#e7b577',s:'#ab9886',c:'#e3d2b7',w:'#fff3da'}
 function tile(rows){
  const sheet=pixSheet(Math.max(...rows.map(row=>row.length)),rows.length)
  rows.forEach((row,y)=>[...row].forEach((id,x)=>{if(colors[id])sheet.set(x,y,colors[id])}))
  return sheet.canvas(false)
 }
 return {
  coat:tile([
   '.............kkkkkkkk',
   '...kkkkkkkkkkgggggccck',
   '..kccgggggggggttggcwwwk',
   '.kcgggtttttttttttggcwwck',
   'kcgtttttgtttttttttggcwck',
   'kgttttttttttrrttttgggcck',
   'kgtttrrrtttttttttttgccck',
   'kgttrrrtttttttrrrttggcck',
   'kcttrtttrrrrrrrrrttgccsk',
   '.kggttgrrrbbrrrtttgccsk',
   '.kccgggccssssrttggcwcck',
   '..ksccsskkkkksggccwcsk',
   '...kkkkk.....kssccssk',
   '..............kkkkkk']),
  plume:tile([
   '....kkkkkk',
   '..kkcwwwwwkk',
   '.kcwwwwccwwwk',
   'kcwwwcgttgcwck',
   'kwwcgtbkkkccwk',
   'kwcgtbk...kcck',
   'kccgtbk....ksk',
   '.ksgttbk....k',
   '..ksgtttt',
   '...ksttrrt',
   '....strrt']),
  face:tile([
   'kk',
   'kckk',
   'kcsbkkkkk',
   '.krtgtggck',
   '.ktgttcwkkk',
   'kggttgcwwwwwwkkk',
   'kgttggcwwwwwwwkk',
   'kgtttgccwwwwwkkk',
   'ktttgtcwkcckk',
   '.krtgtcckkk',
   'kcsbkksssk',
   'kckk..kkk',
   'kk'])
 }
}
function shepherd(b,t){
 const scarf=scarves[profile.crew.scarf||0]
 const art=scoutTiles??=scoutCoat()
 const gait=b.stride||0,pace=clamp((b.speed||0)/82,0,1),sniff=b.task==='idle'||b.task==='fetch'&&b.goal&&dist(b,b.goal)<34
 const asleep=b.task==='rest',idle=b.task==='idle'&&!b.happy
 const stretch=idle&&t%15<2?Math.sin(t%15*pi/2):0
 const scratch=idle&&t%15>13?Math.sin(t*22):0
 const dig=t<(b.digging||0),wag=b.happy?.51*Math.sin(14*t):.26*Math.sin(5*t)+.12*Math.sin(2*t)+pace*.14*Math.sin(gait)
 for(const s of [-1,1])for(const f of [-1,1]){
  const stride=s*f*Math.sin(gait)*pace*(f===1?5:4)+(dig&&f===1?s*Math.sin(t*29)*5:0)
  const hip=f*7,paw=hip+stride+f*2+(f===1?stretch*6:s===1&&scratch?11+scratch*3:0)
  stroke(hip,s*4,paw,s*6,4,'#45362e')
  stroke(hip,s*4,paw,s*6,3,'#c6af92')
  box(paw-1,s*6-1,4,3,'#f9ebd3');box(paw+2,s*6,1,1,'#af9881')
 }
 ctx.save();ctx.imageSmoothingEnabled=false
 ctx.drawImage(art.coat,-13,-7)
 if((b.rank||crewRank(0))>=3){
  for(const side of [-1,1]){
   const y=side*4-2
   box(-6,y,8,5,'#302c29');box(-5,y+1,6,3,'#837451')
   box(-5,y+1,6,1,'#baaa7d');box(-3,y+1,2,3,'#494539')
   box(-3,y+2,2,1,'#dfcfaa')
  }
  if(!b.rescued){box(-4,-6,3,1,'#fff3e2');box(-3,-7,1,3,'#fff3e2')}
 }
 rot(-10,0,asleep?-.9:wag,()=>ctx.drawImage(art.plume,-8,-9))
 // Crimson knot with two short trailing folds.
 rot(5,5,.2*wag,()=>{
  poly([[2,-2],[-7,2],[-4,3],[-5,5],[2,1]],scarf[1],scarf[0],1)
  box(-4,2,4,1,scarf[2])
 })
 rot(8,0,asleep?1.18:scratch?.35+scratch*.12:sniff?.32*Math.sin(t*7):.08*Math.sin(gait)*pace,()=>{
  ctx.translate(asleep?-3:sniff?1.4+Math.sin(t*11):Math.sin(gait*2)*pace*.55,0)
  poly([[-2,-7],[2,-6],[1,5],[-3,7],[-5,0]],scarf[0],'#411823',1)
  poly([[-2,-6],[1,-5],[0,5],[-2,6],[-4,0]],scarf[1])
  box(-3,-3,1,5,scarf[2]);box(-3,5,3,2,scarf[0])
  ctx.drawImage(art.face,1,-6)
  if(b.cargo)rot(15,0,pi/2,()=>{ctx.scale(.63,.63);itemSprite(b.cargo)})
 })
 ctx.restore()
}

function kiteBody(b,t){
 let dark='#0b1019',steel='#536471',rim='#b8c7c6'
 for(let s of [-1,1])for(let f of [-1,1]){
 let x=f*13,y=s*(f>0?13:11)
 stroke(f*3,s*3,x,y,3.8,dark);stroke(f*3,s*3,x,y,2,steel)
 stroke(f*4,s*3-1,x,y-1,.8,rim)
 dot(x,y,3.3,dark);dot(x,y,2.5,steel)
 box(x-1,y-1,2,2,'#cbd2cd')
 dot(x+f*2,y+s,1,f>0?'#74ffe4':'#e96449')
 rot(x,y,t*(f*s*34)+s*.65,()=>{
 dot(0,0,8,'#b4d6ef18')
 for(let j of [-1,1]){
 stroke(0,0,j*7.8,0,1.6,'#13202ada');stroke(0,0,j*6,-j*1.8,1.4,'#b7daee3b')
 stroke(j*6.5,0,j*7.6,0,1,'#cfdee2b0')
 }
 dot(0,0,1.3,dark);dot(-.3,-.3,.7,rim)
 })
 }
 poly([[-11,-4],[-6,-7],[6,-7],[11,-4],[11,4],[6,7],[-6,7],[-11,4]],'#4c5961',dark,1.5)
 poly([[-10,-4],[-6,-6],[5,-6],[10,-3],[9,3],[5,5],[-7,5],[-10,3]],'#a7b2b5')
 stroke(-7,-5,5,-5,1,'#e2ebe2')
 box(-8,-3,11,7,steel);box(-7,-3,9,6,'#263442')
 for(let j=-6;j<2;j+=2)box(j,-2,1,4,'#64737d')
 box(5,-2,3,4,'#526168');box(6,-1,1,2,'#8ffce7')
 for(let s of [-1,1])dot(9,s*3,1,dark)
 oval(11,0,3.6,3.1,dark);oval(12,0,1.9,2.2,'#305571');dot(13,-.5,.9,'#9fe2f5')
}
const companionScale=.86
function axleBody(b,t){
 const ink='#0b1118',steel='#5b6970',silver='#b1bfc1',paint='#c88026'
 box(-14,-10,28,20,ink)
 for(let s of [-1,1]){
 for(let x of [-10,0,10]){
 let y=s*10
 box(x-4,y-3,9,7,'#0a1018');box(x-3,y-2,7,5,'#282f34')
 for(let k=-4+((b.stride||0)*1.6)%2.5;k<4;k+=2.5)stroke(x+k,y-2,x+k+1,y+2,1,'#475056')
 }
 box(-14,s*7,28,1,silver)
 }
 box(-15,-7,30,14,'#663f24');box(-14,-7,27,12,paint);box(-13,-7,24,1,'#ffce6f')
 box(-12,-5,9,10,ink);box(-11,-4,7,8,'#34383a')
 for(let k=-10;k<=-5;k+=2)box(k,-3,1,6,steel)
 for(let s of [-1,1]){
 box(12,s*5-2,3,4,ink);box(13,s*5-1,2,2,'#ffe6a8')
 box(-15,s*5,2,1,'#d04730');dot(-2,s*5,1,'#754420')
 }
 stroke(15,-7,15,7,2,steel)
 for(let j=-5;j<=5;j+=4)stroke(15,j,16,j+1,1,'#ffba4e')
 box(-10,-8,5,3,steel);box(-9,-7,3,1,'#95dedb')
 let g=b.working,u=b.extend||0,reach=g?dist(g,b)/companionScale:b.armReach||32
 if(g)b.armReach=reach
 let target=g?Math.atan2(g.y-b.y,g.x-b.x)-b.a:0
 let x=11+(reach*Math.cos(target)-11)*u,y=-3+(reach*Math.sin(target)+3)*u
 let ex=-4+22*u,ey=3+Math.sin(u*pi)*7
 for(let [a,v,d,f] of [[4,0,ex,ey],[ex,ey,x,y]]){
 stroke(a,v,d,f,5,ink);stroke(a,v,d,f,3.2,'#ad7027');stroke(a,v-1,d,f-1,1,'#ffcd73')
 }
 for(let [a,v] of [[4,0],[ex,ey],[x,y]]){dot(a,v,2.7,ink);dot(a,v,1.9,steel);dot(a-.4,v-.5,.9,silver)}
 for(let s of [-1,1])stroke(x,y,x+2,y+s*2,1.2,silver)
 if(g&&u>.95){
 let f=(g.wood?g.leaf:g.h)/gateMax(g)
 for(let j=0;j<4;j++){let k=(t*3+j*.25)%1;stroke(x-9*k,y+Math.sin(j*4)*k*8,x-11*k,y+Math.sin(j*4)*k*10,1,'#ffd789')}
 rot(0,0,-b.a,()=>{box(-13,17,26,3,'#111722');box(-13,17,26*f,2,'#85dccb')})
 }
}

function drawCompanions(t){
 for(let b of p.crewBots)if(b){
 if(!b.i){
  const y=b.y-22
  if(b.aidUntil>time){box(b.x-5,y,10,4,'#86efbc');box(b.x-2,y-3,4,10,'#86efbc')}
  else if(b.alertUntil>time){box(b.x-1,y-4,3,6,'#ffd078');box(b.x-1,y+4,3,2,'#ffd078')}
 }
 oval(b.x,b.y,(b.i===1?17:15)*companionScale,(b.i===2?13:8)*companionScale,b.i===1?'#0308145c':'#03081499',b.a)
 rot(b.x,b.y-(b.i===1?16+Math.sin(t*4)*2:0),b.a,()=>{
 ctx.scale(companionScale,companionScale)
 if(!b.i)shepherd(b,t);else if(b.i===1)kiteBody(b,t);else axleBody(b,t)

















 })
 }
 for(let g of doors)if(!g.wood&&g.h&&g.protectedUntil>time&&inSight(g))rot(g.x,g.y,g.a,()=>box(-44,-6,88,2,'#61e6ec'))
}

