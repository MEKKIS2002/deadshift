// IDs 0–10 belong to the original decor catalogue. Built pieces never enter the rare loot pool.
const homeBuilds=[
 ['Curio cabinet',96,40,0,'Protect up to six valuables from market sales.','#9fffe22b'],
 ['Legendary mount',100,40,0,'Show a legendary gun from your armory or loadout.','#ffbb4930'],
 ['Service archive',94,44,3,'Medals, extraction photos and the memorial book.'],
 ['Coffee station',48,38,4,'Brew before a raid for +1 stamina per second for five minutes.'],
 ['Cleaning bench',76,42,6,'Prepare your weapons for 10% less recoil for five minutes.'],
 ['Reading lamp',26,26,2,'Switch between warm light, daylight and off.','#ffc57483'],
 ['Dispatch TV',68,38,5,'Check the opening weather and raid conditions.','#73d6f042'],
 ['Kennel cushion',54,36,5,'While placed, Scout recovers in one minute instead of two.'],
 ['Listening station',64,32,4,'Play After Hours, an original instrumental record.']
]
function homeCollection(){
 const s=outpost()
 if(!s.collection){
  s.collection={case:[],deaths:[],kills:profile.history.reduce((a,r)=>a+r.kills,0),exits:{}}
  for(const r of profile.history)if(r.site)s.collection.exits[r.site]=(s.collection.exits[r.site]||0)+1
  ;(s.decor??=[]).push({id:11},{id:12})
 }
 return s.collection
}
function installed(id){return outpost().decor?.some(q=>q.id===id&&q.x!=null)}
function displayWeapons(){
 return [...new Set([...outpost().stock,profile.kit.main,profile.kit.side].filter(i=>i!=null&&rarity(i)===rarities[4]))]
}
function selectedMount(){
 const owned=displayWeapons()
 return owned.includes(homeCollection().gun)?homeCollection().gun:owned[0]
}
function homeMove(id,rate,remove=false){
 if(!inBase())return
 const shelf=homeCollection().case,book=marketBook()
 if(remove){
  if(!shelf[id])return
  const item=shelf.splice(id,1)[0]
  book.stock[item.id]=(book.stock[item.id]||0)+1
  if(item.rate!==100){
   const rates=((book.rates??={})[item.id]??={})
   rates[item.rate]=(rates[item.rate]||0)+1
  }
 }else{
  if(shelf.length>=6||!tradeGoods[id]||!marketLots(id).some(l=>l.rate===rate&&l.count>0))return
  book.stock[id]--
  if(rate!==100&&!--book.rates[id][rate])delete book.rates[id][rate]
  shelf.push({id,rate})
 }
 roomSound('latch',.28);saveProfile();livingDesk(0)
}
function buildHomeItem(index){
 const s=outpost(),item=homeBuilds[index]
 if(!inBase()||!item||s.parts<item[3]||index!==5&&s.decor.some(q=>q.id===index+11))return
 s.parts-=item[3];s.decor.push({id:index+11})
 saveProfile();playFX('metal_thud1',.28);homeEditor(s.decor.length-1)
}
function homeFinish(key,n){
 if(!inBase()||!['floor','wall'].includes(key))return
 homeCollection()[key]=n;homeArtLevel=-1;ensureHomeArt();rebuildHomeGrid();saveProfile();livingDesk(2)
}
function chooseMount(n){
 if(!inBase()||!displayWeapons().includes(n))return
 homeCollection().gun=n;saveProfile();playFX('rack',.31);livingDesk()
}
function homeRecord(ok,site){
 if(lab.used||!inRun())return
 const a=homeCollection()
 a.kills+=kills
 if(!ok){
  a.deaths.unshift({sunburn:mapName==='sunburn',city:mapName==='city',wave,kills,at:Date.now()});a.deaths.length=Math.min(a.deaths.length,12)
  return
 }
 a.exits[site.name]=(a.exits[site.name]||0)+1
 if(p.carriers)a.carrier=true
 if(p.hordeCleared)a.horde=true
 if(p.breachedA4)a.breach=true
 // Only six small photos in the save. Read back once at the end of a raid.
 if(p.raidPhoto){
  const photos=a.photos??=[]
  photos.unshift({src:p.raidPhoto,site:site.name,wave});photos.length=Math.min(photos.length,6)
 }
}
function departurePhoto(){
 if(lab.used||p.raidPhoto!=null)return
 const k=document.createElement('canvas');k.width=192;k.height=108
 try{k.getContext('2d').drawImage(cv,0,0,192,108);p.raidPhoto=k.toDataURL('image/jpeg',.8)}catch{p.raidPhoto=false}
}
function homeMedals(){
 const peak=Math.max(0,...profile.history.map(r=>r.wave-1),homeCollection().cleared||0)
 return Object.keys(waveAwards).filter(n=>n<=peak||profile.waveAwards?.[n])
}
function livingDesk(tab=0){
 if(!inBase())return
 const safe=value=>String(value).replace(/[<>&]/g,'')
 const a=homeCollection(),s=stores(),titles=['Collection','Furnishings','Finishes','Records','Broadcast']
 const nav=titles.map((t,j)=>tabBtn(j===tab,t,'livingDesk('+j+')')).join('')+tabBtn(false,'Arrange','homeEditor()')
 const title=(name,tag='')=>`<h3>${name}<small>${tag}</small></h3>`
 const tile=(src,name,tag,action,cls='',gunKey='')=>`<button class="exTile ${cls}" onclick="${action}"><img data-gun="${gunKey}" src="${src}"><b>${name}</b><small>${tag}</small></button>`
 const grid=items=>'<div class="exGrid">'+items.join('')+'</div>'
 let body=''
 if(!tab){
  const shown=a.case.map((v,i)=>tile(marketArt(tradeGoods[v.id]),tradeGoods[v.id].name,'Return · '+v.rate+'%', 'homeMove('+i+',0,true)'))
  while(shown.length<6)shown.push('<div class="exTile vacancy">+</div>')
  const items=tradeGoods.flatMap(g=>marketLots(g.id).map(l=>tile(marketArt(g),g.name,'Display · '+l.rate+'% × '+l.count,'homeMove('+g.id+','+l.rate+')')))
  const weapons=displayWeapons().map(n=>tile(benchIcon(n,[],null).src,guns[n][0],n===selectedMount()?'Mounted':'Mount','chooseMount('+n+')',n===selectedMount()?'mounted':'',portraitKey(n,[],null)))
  body=title('Curio cabinet',a.case.length+' / 6 · Protected from sale')+grid(shown)+title('Market stock',a.case.length===6?'Cabinet full · return a piece first':'Select an item to display')+(items.length?grid(items):'<p>Extract with valuables to fill your cabinet.</p>')+
   title('Legendary mount','Tracks owned weapons')+(weapons.length?grid(weapons):'<p>Recover a legendary weapon to hang it here.</p>')
 }else if(tab===1){
  body=title('Build & arrange',s.parts+' salvage')+'<div class="exBuild">'+homeBuilds.map(([name,,,cost,note],j)=>{
   const k=s.decor.findIndex(q=>q.id===11+j)
   return `<div><img src="${staticIcon(decorSprite(11+j))}"><section><b>${name}</b><p>${note}</p></section>
   ${k>=0?'<button onclick="homeEditor('+k+')">Arrange</button>':''}
   ${k<0||j===5?'<button '+(cost>s.parts?'disabled':'')+' onclick="buildHomeItem('+j+')">'+cost+' salvage</button>':''}</div>`
  }).join('')+'</div>'
 }else if(tab===2){
  for(const [key,name,opts] of [['floor','Floorboards',[['Oak','#906347'],['Pine','#a4946c'],['Slate','#616e79']]],['wall','Wall trim',[['Original','#554d43'],['Juniper','#386357'],['Oxide','#883f37']]]]){
   body+=title(name,'Living quarters')+'<div class="exSwatch">'+opts.map(([label,col],i)=>`<button style="border-top:1.4em solid ${col}" onclick="homeFinish('${key}',${i})">${(a[key]||0)===i?'✓ ':''}${label}</button>`).join('')+'</div>'
  }
  body+=title('Lighting')+'<p>Place reading lamps in Arrange. Approach a lamp and press E to change its light.</p>'
 }else if(tab===3){
  const trophies=[a.carrier&&'Carrier specimen',a.horde&&'Horde breaker',a.breach&&'A4 breach'].map((name,i)=>name?'<span><img src="'+staticIcon(archivePin(i))+'">'+name+'</span>':'').join('')
  body=title('Service record',money(a.kills)+' logged kills · '+profile.extractions+' extractions')+
   '<div class="exMedals">'+homeMedals().map(n=>'<span><img src="'+staticIcon(waveMedal(n))+'"> '+waveAwards[n][0]+'</span>').join('')+trophies+'</div>'+
   title('Extraction log','Best score · '+money(profile.bestScore))+
   '<div class="exPhotos">'+(a.photos||[]).map(photo=>/^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(photo.src)?`<figure><img src="${photo.src}"><figcaption>${safe(photo.site)} · W${+photo.wave}</figcaption></figure>`:'').join('')+'</div>'+
   profile.history.slice().sort((a,b)=>b.score-a.score).slice(0,5).map(r=>'<p>'+safe(r.grade)+' · '+safe(r.site)+' / Wave '+(+r.wave)+' / '+money(r.score)+'</p>').join('')+
   title('Memorial','Last 12 losses')+(a.deaths.map(r=>'<p>'+new Date(r.at).toLocaleDateString()+' · '+(r.sunburn?'Sunburn':r.city?'Blackwater':'Westbridge')+' / Wave '+(+r.wave)+' / '+(+r.kills)+' kills</p>').join('')||'<p>No losses recorded since the archive opened.</p>')
 }else{
  body=title('Northline emergency band','Opening conditions')+raidMaps.filter(m=>m.open).map(m=>`<div class="exStation"><b>${m.name}</b><p>${m.id==='sunburn'?'Clear daylight':'Drizzle'} · Difficulty ${m.difficulty}/5 · Loot ${m.lootValue}/5</p></div>`).join('')+
   title('Field reports')+'<p>Watch for downed aircraft, abandoned convoys and emergency radio calls.</p>'
 }
 hubFrame('Living quarters','Safehouse',`<div class="exRoom">${body}</div>`,nav)
}

const roomSounds={},lightPools={}
const archivePins=[]
function archivePin(i){
 if(archivePins[i])return archivePins[i]
 const k=document.createElement('canvas');k.width=20;k.height=24
 const g=k.getContext('2d'),colors=['#a1dd75','#f5794a','#ffc45c']
 const r=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 for(let y=0;y<20;y++){
  const inset=y<3?3-y:Math.max(0,y-12)
  r(inset,y+2,20-2*inset,1,'#b68b50');r(inset+1,y+2,18-2*inset,1,'#232c33')
 }
 const shape=[['01110','00100','01110','01010','01110','01110'],['01110','11111','01010','11111','01110','01010'],['00100','00100','01110','11111','00100','01110']][i]
 shape.forEach((row,y)=>[...row].forEach((b,x)=>{if(+b)r(5+x*2,5+y*2,2,2,colors[i])}))
 return archivePins[i]=k
}
function roomVolume(){
 for(const audio of Object.values(roomSounds))audio.volume=muted?0:audio.level*prefs.volume/100
}
function roomSound(name,volume,loop=false){
 const audio=roomSounds[name]??=new Audio('js/audio/'+name+'.m4a')
 audio.loop=loop;audio.level=volume;audio.volume=muted?0:volume*prefs.volume/100
 audio.currentTime=0;audio.play().catch(()=>{})
}
function silenceRoom(){for(const a of Object.values(roomSounds))a.pause()}
function useExhibit(q){
 const a=homeCollection()
 switch(q.id){
 case 11:case 12:return livingDesk()
 case 13:return livingDesk(3)
 case 14:case 15:{
  const key=q.id===14?'coffee':'clean'
  if(!a[key]){roomSound(q.id===14?'latch':'brush',.32);a[key]=true;saveProfile()}
  break
 }
 case 16:q.tint=((q.tint||0)+1)%3;roomSound('latch',.2);saveProfile();break
 case 17:return livingDesk(4)
 case 1:case 19:
  if(roomSounds.afterhours&&!roomSounds.afterhours.paused)roomSounds.afterhours.pause()
  else roomSound('afterhours',.29,true)
 }
}
function homeInteract(best){
 const a=homeCollection()
 for(const q of outpost().decor){
  if(q.x==null)continue
  const dx=Math.abs(p.x-BX-q.x),dy=Math.abs(p.y-BY-q.y)
  if(dx>120||dy>120)continue
  if(q.id===4&&time>=(p.nextTank||0)){roomSound('bubbles',.12);p.nextTank=time+12}
  if(q.id!==1&&(q.id<11||q.id===18))continue
  const {w,h}=footprint(q),d=Math.hypot(Math.max(0,dx-w/2),Math.max(0,dy-h/2))
  if(d>31||d>=best||!line(p,{x:BX+q.x,y:BY+q.y},0,1))continue
  best=d
  const text=q.id===14?(a.coffee?'Coffee ready':'Brew coffee'):q.id===15?(a.clean?'Weapons ready':'Clean weapons'):furnishings[q.id].name
  basePrompt={exhibit:text,label:text,use:()=>useExhibit(q)}
 }
}
function roomPool(light){
 if(lightPools[light])return lightPools[light]
 const k=document.createElement('canvas');k.width=k.height=168
 const g=k.getContext('2d'),pool=g.createRadialGradient(84,84,0,84,84,84)
 pool.addColorStop(0,light);pool.addColorStop(1,light.slice(0,7)+'00')
 g.fillStyle=pool;g.fillRect(0,0,168,168)
 return lightPools[light]=k
}
let mountedGun,archiveMedals=[]
function refreshExhibits(g){
 mountedGun=selectedMount();archiveMedals=homeMedals()
 const a=homeCollection()
 // Pinned district chart and brass tally plate on the lounge wall.
 g.fillStyle='#281d19';g.fillRect(818,1056,86,27)
 g.fillStyle='#967651';g.fillRect(820,1058,82,23)
 g.fillStyle='#b8bfac';g.fillRect(822,1060,44,19)
 g.fillStyle='#596d70'
 for(let i=0;i<24;i++)g.fillRect(823+i%8*5,1061+Math.floor(i/8)*5,3,4)
 g.fillRect(822,1076,44,3)
 Object.keys(a.exits).slice(0,7).forEach((_,i)=>{g.fillStyle='#ae392d';g.fillRect(824+i*6,1062+i*7%13,2,3)})
 g.fillStyle='#2c302f';g.fillRect(868,1060,32,19)
 label('KILLS',884,1065,6,'#dcb776','center');label(String(a.kills),884,1073,7,'#f5e5b7','center')
}
function exhibitContents(g,q){
 const a=homeCollection(),t=Math.floor(time*8)
 g.imageSmoothingEnabled=false
 if(q.id===11){
  a.case.forEach((v,i)=>g.drawImage(valuableSprite(tradeGoods[v.id]),-45+i*15,-9,15,15))
  g.fillStyle='#afffea30'
  for(let j=0;j<20;j++)for(const x of [-27,15])g.fillRect(x-j,-12+j,4,1)
 }else if(q.id===12&&mountedGun!=null){
  const k=gunCaseSprite(mountedGun)
  if(!k)return
  const scale=Math.min(87/k.width,27/k.height)
  g.drawImage(k,-Math.round(k.width*scale/2),-Math.round(k.height*scale/2)-2,Math.round(k.width*scale),Math.round(k.height*scale))
 }else if(q.id===13){
  archiveMedals.slice(-4).forEach((n,i)=>g.drawImage(waveMedal(n),-42+i*15,-12,15,17))
  for(const [i,earned] of [a.carrier,a.horde,a.breach].entries())if(earned)g.drawImage(archivePin(i),17+i*7,-10,7,10)
 }else if(q.id===4){
  for(let i=0;i<3;i++){
   const x=Math.round(21*Math.sin(t*.09+i*3)),y=i*5-7
   g.fillStyle=['#ffc565','#ed8155','#c4faff'][i];g.fillRect(x,y,5,2);g.fillRect(x+(Math.cos(t*.09+i*3)>0?-2:5),y-1,2,4)
   g.fillStyle='#c4faff';g.fillRect(24+i%2,-(t+i*6)%19+7,1,1)
  }
 }else if(q.id===14){
  g.fillStyle='#fff6df87'
  for(let i=0;i<10;i++)g.fillRect(11+Math.round(Math.sin((t+i)*.6)),1-i,2,1)
 }else if(q.id===17){g.fillStyle='#d5ffff35';g.fillRect(-27,-12+t%20,42,2)}
}
