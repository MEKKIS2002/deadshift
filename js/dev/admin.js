function resetLab(){lab={tab:0,used:false,speed:1,rain:-1,kind:0,count:5,place:0,gun:null,amount:3,side:-1}}
const labGear=[
 ['vest','Carrier','Extra reserve'],['vest','Patrol','Guard'],
 ['helmet','Recon','Vision'],['helmet','Patrol','Guard'],
 ['boots','Scout','Speed'],['boots','Trail','Less corpse drag'],['boots','Marsh','Ignore bodies'],
 ['gloves','Work','Less melee wear']]
function labCatalog(){
 let out=[]
 for(let slot of ['helmet','vest','gloves','boots']){
  gearModels[slot].forEach((list,tier)=>{
   for(let model of list)out.push({slot,tier,model})
   if(slot==='helmet'&&tier===3)out.push({slot:'helmet',tier:3,model:'Night vision helmet',nv:true})
  })
 }
 return out
}
function labEquipModel(j){
 let item=labCatalog()[j]
 if(!item)return 'Unknown gear'
 let g
 if(item.nv){
  g=nightVisionHelmet()
 }else{
  let defVar={vest:'Carrier',helmet:'Recon',boots:'Scout',gloves:'Work'}[item.slot]
  g=wearable(item.slot,item.tier,false,defVar)
  let suffix=g.name.includes(' · ')?g.name.slice(g.name.indexOf(' · ')):''
  g.model=item.model;g.name=item.model+suffix
 }
 g.life=Math.max(1,Math.round(g.max*(lab.condition??100)/100))
 let old=p.kit[item.slot]
 if(old)putOnFloor({...old,...dropSpot(),angle:-.3})
 p.kit[item.slot]=g;if(g.nv)p.nvOff=false;checkReserve()
 return rarities[item.tier].name+' '+g.name
}
function labEquip(j){
 let [slot,variant]=labGear[j],tier=lab.tier
 if(variant==='Marsh')tier=Math.max(2,tier)
 let g=wearable(slot,tier,false,variant)
 g.life=Math.max(1,Math.round(g.max*lab.condition/100))
 let old=p.kit[slot]
 if(old)putOnFloor({...old,...dropSpot(),angle:-.3})
 p.kit[slot]=g;checkReserve()
 return rarities[tier].name+' '+g.name
}
function readyCrew(){
 for(let b of p.crewBots)if(b)b.next=b.dig=b.lure=b.shield=time-1
}

function dressOfficer(m,officer,helmet){m.officer=officer;m.inmate=!officer;m.helmeted=helmet;if(officer)m.h*=m.helmeted?4:2
 Object.assign(m.look,officer?{job:12,shirt:'#335178',pants:'#1d3049',hat:m.helmeted?13:8,accent:'#edc26b'}:{job:13,shirt:'#cb5b27',pants:'#a24625',hat:0,accent:'#edd2a2'})}
function labPlaces(){
 let list=mapName==='westbridge'?[
  ['Military Checkpoint',westX+6500,westY+465],
  ['Arrivals · Check-In',westX+6500,westY+1150],
  ['Skybrew Café',westX+5050,westY+1120],
  ['Baggage Sorting',westX+5850,westY+2150],
  ['Security Screening',westX+7500,westY+2150],
  ['Cargo Warehouse',westX+8800,westY+1800],
  ['Police · C4 Lockup',westX+9650,westY+2050],
  ['ATC Radar Tower',westX+8580,westY+530],
  ['Runway 09R Beacon',westX+9460,westY+500],
  ['Departures A1–A5',westX+6990,westY+3250],
  ['Rotunda B-Gates',westX+1800,westY+4590],
  ['Private Jet Ramp',westX+3090,westY+4870],
  ['C-17 Military · A4',westX+8360,westY+4350]
 ]:[['Market fountain',7290,1210],['Harbour',7110,2500],['Yacht',7110,2788],['Old town',1410,938],['Canal bridge',8300,950],['Night Exchange · trader',4800,3007]]
 for(let b of blocks)list.push([b.name,b.x+b.w/2,b.y+b.h/2,b])
 for(let q of stations)if(['bench','shop','field','crate'].includes(q.type))list.push([({shop:'Supply',bench:'Workbench',field:'Field gear',crate:'Night crate'})[q.type]+' · '+q.x,q.x,q.y+52])
 return list
}
function labSpot(x,y,room,limit=200){
 for(let r=0;r<=limit;r+=8)for(let j=0;j<=r;j++){
 let a=j*6.283/(r+1),u=Math.round(x+Math.cos(a)*r),v=Math.round(y+Math.sin(a)*r)
 if(playerBlocked(u,v)||room&&inside(u,v)!==room||z.some(m=>Math.hypot(u-m.x,v-m.y)<26))continue
 return {x:u,y:v}
 }
}
function labPanel(note=''){
 if(lab.tab===7&&!inBase())lab.tab=0
 let tab=lab.tab,i=p.gun
 // Every dropdown lists its options A-Z; values keep their original index.
 let values=(id,list,index)=>'<select aria-label="'+id+'" id="lab-'+id+'">'+list.map((name,j)=>[name,j]).sort((a,b)=>String(a[0]).localeCompare(String(b[0]),'en',{numeric:true})).map(([name,j])=>'<option value="'+j+'" '+(index===j?'selected':'')+'>'+name+'</option>').join('')+'</select>'
 let num=(id,n,min=0,max=999999999)=>'<input aria-label="'+id+'" id="lab-'+id+'" type=number min="'+min+'" max="'+max+'" value="'+n+'">'
 let btn=(cmd,title,arg=0,cl='',off=false)=>'<button class="'+cl+'" '+(off?'disabled':'')+' onclick="testRun(\''+cmd+'\','+arg+')">'+title+'</button>'
 let row=(...els)=>'<div class=line>'+els.join('')+'</div>'
 let title=t=>'<div class=k>'+t+'</div>',pair=els=>'<div class=pair>'+els.join('')+'</div>'
 let resource=(key,name,n)=>row('<span>'+name+'</span>',num(key,n),btn(key,'Set'))
 let l='',r=''
 if(tab===0){
 l=title('Survivor')+pair(['God mode','Infinite ammo','Infinite utility','One-hit kills','Freeze infected','Pause spawns','Spectator mode'].map((v,j)=>btn('toggle',v+'<i>'+(lab['f'+j]?'ON':'OFF')+'</i>',j,lab['f'+j]?'on':'')))+
 '<hr>'+title('Vitals & wallet')+resource('h','Health',Math.ceil(p.h))+resource('cash','Cash',p.cash)+resource('scrap','Scrap',p.scrap)+resource('coins','Coins',p.coins)+row(btn('heal','Heal fully',0,'wide'),btn('rich','+10k cash / 500 scrap',0,'wide'))
 r=title('Wave control')+row(num('wave',wave,1,Math.floor((Number.MAX_SAFE_INTEGER-12)/5)),values('direction',['Auto','North','East','South','West'],lab.side+1),btn('wave','Start'))+
 row(btn('clear','Clear active',0,'wide'),btn('finish','Finish wave',0,'wide'))+
 '<hr>'+title('Spawn infected')+row(values('enemy',['Walker','Runner','Crawler','Jumper','Horde','Stalker','Wrecker','Officer','Riot officer','Inmate','Screamer','Bomber (WBI)','Security (WBI)',...strains],lab.kind),num('count',lab.count,1,100),btn('spawn','Spawn'))+
 '<small>1–100 nearby infected or one horde of 15–50. '+hordeQueue.length+' scheduled hordes remaining.</small><hr>'+title('Simulation speed')+row(...[.25,.5,1,2,4].map(v=>btn('speed',v+'×',v,'wide '+(lab.speed===v?'on':''))))
 }else if(tab===1){
 l=title('Weapon rack')+row(values('weapon',guns.map((g,j)=>g[0]+' · '+(sidearm(j)?'Sidearm':'Primary')+' / '+rarity(j).name),i),btn('gun','Give'))+
 row('<img '+gunImg(i)+'>','<div>'+guns[i][0]+'<br><b>'+p.ammo[i]+' / '+p.reserve[i]+'</b></div>',btn('ammo','Refill',0,'wide'))+
 row(btn('swap','Swap slots',0,'wide',p.main==null||p.side==null),num('ammo',p.reserve[i]),btn('reserve','Set reserve'))+
 '<hr>'+title('Utility · '+carried()+' carried')+row('<span>Quantity</span>',num('amount',lab.amount,1,999),btn('empty','Empty bag'))+
 pair(items.map((a,j)=>btn('item',a[0]+'<i>×'+p.bag[j]+'</i>',j)))+'<small>Test grants can exceed normal carrying capacity.</small>'
 r=title('Attachments / '+guns[i][0])+pair(byName(parts.map((a,j)=>j),j=>parts[j][1]).map(j=>{let a=parts[j];return btn('mod',a[1]+'<i>'+(has(a[0])?'ON':'+')+'</i>',j,has(a[0])?'on':'',!compatible(a,i))}))+row(btn('kit','Fit full kit',0,'wide'),btn('strip','Remove all',0,'wide'))+'<small>Only compatible parts can be fitted. Select again to remove.</small>'
 }else if(tab===2){
 l=title('Field perks · add a rank')+perks.map((a,j)=>a[0]==="Loot drop"?'':btn('perk',a[0]+'<span>'+rank(a)+' / '+a[3]+'</span>',j,'perk',rank(a)>=a[3]||p.convert&&['Reclaim','Reserve swap'].includes(a[0]))).join('')
 r=title('Ammo drops')+row(btn('bonus','Chance '+p.luck+'/4',0,'wide',p.luck>=4),btn('bonus','Quantity '+p.yieldBonus+'/4',1,'wide',p.yieldBonus>=4))+
 '<hr>'+title('Trade-off')+row(values('deal',['None',...deals.map(a=>a[0])],1+deals.findIndex(a=>active(a[0]))),btn('deal','Apply'))+
 '<small>'+(p.deal?deals.find(a=>active(a[0])).slice(1).join(' · '):'No active trade-off')+'</small><hr>'+title('Progression')+
 row(btn('max','Max all perks',0,'wide'),btn('choice','Roll perk',0,'wide'),btn('choice','Roll deal',1,'wide'))+
 '<small>Perks apply immediately and bypass unlock waves. A new run resets all changes.</small>'
 r+='<hr>'+title('Ammo conversion')+row(...['Off','To primary','To sidearm'].map((s,j)=>btn('conversion',s,j,'wide '+((p.convert||0)===[0,1,-1][j]?'on':''))))
 }else if(tab===4){
 let catalog=labCatalog(),names=labGear.map(([s,n,e])=>n+' '+s+' · '+e)
 let slotBlock=(slot,heading)=>title(heading)+pair(catalog.map((item,idx)=>item.slot!==slot?'':btn('wearModel',item.model+'<i>'+rarities[item.tier].name+'</i>',idx,p.kit[slot]?.model===item.model?'on':'')).filter(Boolean))
 l=title('Wearable catalog')+
 row('<span>Life %</span>',num('condition',lab.condition??100,1,100),btn('mend','Repair all'),btn('unequipWear','Remove all'))+
 '<hr>'+slotBlock('helmet','Helmets')+
 '<hr>'+slotBlock('vest','Armor / Vests')+
 '<hr>'+slotBlock('gloves','Gloves')+
 '<hr>'+slotBlock('boots','Boots')+
 '<small>Click any model to equip it directly. Replaced items drop nearby so you can inspect ground textures too.</small>'
 r=title('Gear by perk / full set')+row(values('variant',names,lab.variant??0))+
 row(values('tier',rarities.map(q=>q.name),lab.tier??2),btn('wear','Equip'),btn('suit','Full set'))+
 '<hr>'+title('Melee')+
 row(values('melee',meleeGear.map(q=>rarities[q.tier].name+' · '+q.name),lab.melee??0),btn('blade','Equip'))+
 '<small>'+(p.melee?meleeGear[p.melee.index].name+' · '+p.melee.uses+' uses left':'No melee weapon')+'</small>'+
 '<hr>'+title('Valuables · '+p.valuables.length+' held')+
 row(values('valuable',valuableNames.map((n,k)=>n+' · '+treasure(k).price+' coins'),lab.valuable??0))+
 row('<span>Quantity</span>',num('quantity',lab.quantity??1,1,50),btn('value','Give'),btn('collection','One of each'))+
 '<hr>'+title('Night Exchange')+row(btn('tradeTest','Open market',0,'wide'),btn('credit','+50,000 coins',0,'wide'))+
 '<hr>'+title('Keys & access')+row(btn('keys','Give all keys & master card',0,'wide'),'<b>'+p.cellKeys.size+' keys · '+(p.staffKeyUses||0)+' card uses</b>')+
 (mapName==='westbridge'?row(btn('westKey','+1 Security card',1,'wide'),btn('westKey','+5 Master card',5,'wide'),btn('westC4','Give C4',0,'wide'+(p.westC4?' on':''),!!p.westC4)):'')
 }else if(tab===5){
 l=title('Companions · '+p.crewBots.filter(Boolean).length+' / 3')+
 recruits.map((rowData,id)=>{
 let b=p.crewBots[id]
 return '<div class="crewLab">'+row('<strong>'+rowData[0][0]+' · '+['Dog','Drone','Robot'][id]+'</strong>',btn('buddy',b?'Remove':'Recruit',id,b?'on':''),btn('maxBuddy','Max',id))+
 pair(rowData.slice(1).map(([name],k)=>btn('ability',name+'<i>'+(b?.[k+1]?'ON':'+')+'</i>',id*3+k+1,b?.[k+1]?'on':'')))+'</div>'
 }).join('')
 r=title('Squad controls')+row(btn('squad','Recruit all',0,'wide'),btn('squad','Max all',1,'wide'),btn('squad','Remove all',2,'wide'))+
 row(btn('ready','Reset ability cooldowns',0,'wide'))+
 '<small>Toggle any upgrade to recruit its companion for free. Reset timers to test abilities when their conditions are met.</small><hr>'+title('Abilities')+
 recruits.map(rowData=>'<small><b>'+rowData[0][0]+'</b> · '+rowData.slice(1).map(x=>x[1]&&x[0]+' — '+x[2]).join(' ')+'</small>').join('')

 }else if(tab===7&&inBase()){
  const s=stores(),v=lab.basePick||{}
  const grant=(id,names,action='Give')=>row(values(id,names,v[id]??0),btn('base'+id,action))
  l=title('Safehouse wallet · saved immediately')+
   [['Coins',profile.coins],['XP',profile.exp],['Salvage',s.parts]].map(([name,n])=>row('<span>'+name+'</span>',num(name,n),btn('base'+name,'Set'))).join('')+
   '<hr>'+title('Reserve · '+s.stock.length+' / '+rackSize()+' guns')+
   grant('Weapon',guns.map(a=>a[0]))+grant('Armor',labCatalog().map(a=>rarities[a.tier].name+' · '+a.model))+
   '<small>Armor goes to an empty locker or loadout slot.</small><hr>'+title('Stackable items')+
   row('<span>Quantity</span>',num('Stack',v.Stack||1,1,999))+
   grant('Supply',items.map((a,j)=>a[0]+' × '+s.supplies[j]))+
   grant('Material',components.map((a,j)=>a.name+' × '+s.materials[j]))
  r=title('Facilities')+pair(['Generator','Clinic','Quarters',...raidCare.map(a=>a[0])].map((name,j)=>btn('baseUpgrade',name+' '+(j>=3?s[raidCare[j-3][4]]?'✓':'+1':s[['grid','clinic','bunk'][j]]+'/2'),j)))+
   '<hr>'+title('Training and companions')+grant('Skill',[...skillById.values()].map(a=>a.name),'Max')+
   grant('Crew',recruits.map(a=>a[0][0]),'Hire + train')+
   '<hr>'+title('Standard raid attachments')+grant('Parts',guns.map(a=>a[0]),'Unlock all')+
   '<hr>'+title('Contracts')+grant('Mission',contracts.map(a=>a[0]),'Ready to claim')+
   '<small>Claim at the radio. Finished one-time contracts stay closed.</small>'
 }else if(tab===6){
 l=armoryHTML()
 }else{
 l=title('Fast travel')+row(values('place',labPlaces().map(a=>a[0]),lab.place),btn('travel','Go'))+
 row(num('x',Math.round(p.x),-OX,X-OX-1),num('y',Math.round(p.y),-OY,Y-OY-1),btn('coords','Go to XY'))+
 '<small>Moves to the nearest clear floor. Use the map to find stations after teleporting.</small><hr>'+title('Conditions')+
 row(...['Auto','Dry','Light','Storm'].map((s,j)=>btn('rain',s,j,'wide '+(lab.rain===[-1,0,.24,1.24][j]?'on':''))))+
 row(btn('cleanup','Clear remains',0,'wide'),btn('resetLoot','Restock searches',0,'wide'))
 r=title('Test supplies')+pair([btn('drop','Supply box',0),btn('drop','Ammo chute',1),btn('drop','Cash',2),btn('drop','Scrap',3),btn('drop','Main ammo',4),btn('drop','Side ammo',5)])+
 '<hr>'+title('Defenses')+row(btn('repair','Repair standing defenses',0,'wide'))+
 '<small>Broken doors stay broken.</small><hr>'+title('Remote access')+row(btn('remote','Workbench',0,'wide'),btn('remote','Supply shop',1,'wide'),btn('remote','Field gear',2,'wide'))+
 (mapName==='westbridge'?'<hr>'+title('Westbridge systems')+row(btn('westPower','Power: '+(bank.power?'ON':'OFF'),0,'wide'+(bank.power?' on':'')),btn('westBeacon','09R Beacon: '+(p.beacon?'ACTIVE':'OFF'),0,'wide'+(p.beacon?' on':'')))+row(btn('westAlarm','Metal detector alarm',0,'wide'),btn('westOpenExits','Open all exits',0,'wide')):'')
 }
 let old=mode==='admin'&&layer.dataset.page===String(tab)?[...layer.querySelectorAll('.bank')].map(q=>q.scrollTop):[]
 screen('admin','<section class=dev><header><div>'+title('Dead Shift / '+(lab.used?'Test run':'Paused'))+'<h2>Admin panel</h2></div><div class=sum>'+(tab===7?'SAFEHOUSE &nbsp; GRID '+outpost().grid+'<br>'+profile.coins+' COINS &nbsp; '+profile.exp+' XP &nbsp; '+outpost().parts+' SALVAGE':'WAVE '+wave+' &nbsp; '+z.length+' ACTIVE &nbsp; '+queuedInfected()+' QUEUED<br>'+Math.ceil(p.h)+' HP &nbsp; $'+p.cash+' &nbsp; '+p.scrap+' SCRAP &nbsp; ◈ '+p.coins)+'</div><button class=resume onclick="play()">Resume [F2]</button></header><nav>'+['Run & waves','Loadout','Upgrades','World','Gear & loot','Companions','Armory',...(inBase()?['Safehouse']:[])].map((a,j)=>btn('tab',a,j,j===tab?'on':'')).join('')+'</nav>'+(tab===6?'<div class="sheet wide"><div class=bank>'+l+'</div></div>':'<div class=sheet><div class=bank>'+l+'</div><div class=bank>'+r+'</div></div>')+'<div class=foot><b>'+note+'</b><span class=tag>'+(tab===7?'Changes persist in this save':lab.used?'Test run · best wave disabled':'Using a control disables best wave for this raid')+'</span></div></section>')
 layer.dataset.page=tab
 if(old.length)layer.querySelectorAll('.bank').forEach((q,j)=>q.scrollTop=old[j])
}

function testRun(cmd,j){
 if(mode!=='admin')return
 if(cmd==='tab'){lab.tab=j;return labPanel()}
 const read=id=>{
 let el=document.getElementById('lab-'+id)
 return el.tagName==='SELECT'?+el.value:clamp(Math.floor(+el.value||0),+el.min,+el.max)
 }
 if(lab.tab===7&&inBase()&&cmd.startsWith('base')){
  const v=lab.basePick={}
  for(const name of ['Weapon','Armor','Supply','Material','Stack','Crew','Skill','Parts','Mission'])v[name]=read(name)
  const msg=grantSafehouse(cmd.slice(4),j,v,read)
  saveProfile();return labPanel(msg)
 }
 if(lab.tab===4)for(let id of ['tier','variant','condition','melee','valuable','quantity'])lab[id]=read(id)
 let msg='Updated',i=p.gun
 lab.used=true
 function addPerk(a){
 if(p.convert&&['Reclaim','Reserve swap'].includes(a[0])||rank(a)>=a[3]||a[0]==='Loot drop')return
 a[2]();p.ranks[a[0]]=(p.ranks[a[0]]||0)+1
 }
 function fit(a,remove){
 if(!compatible(a,i))return;let id=a[0]
 if(!p.built[i].includes(id))p.built[i].push(id)
 p.mods[i]=p.mods[i].filter(k=>parts.find(part=>part[0]===k)[3]!==a[3])
 if(!remove)p.mods[i].push(id)
 }
 function clearActive(){
 z=[];alarmQueue=alarmDelay=0
 for(let q of cars)q.timer=0
 }
 switch(cmd){
 case 'wear':msg=labEquip(lab.variant)+' equipped';break
 case 'wearModel':msg=labEquipModel(j)+' equipped';break
 case 'unequipWear':p.kit={};checkReserve();msg='All wearable gear removed';break
 case 'suit':{
 let slots=[0,2,4,7]
 for(let k of slots)labEquip(labGear[k][0]===labGear[lab.variant][0]?lab.variant:k)
 msg='Equipped full set';break
 }
 case 'blade':{
 let index=lab.melee,q=meleeGear[index]
 if(p.melee)putOnFloor({...p.melee,...dropSpot(),angle:.25})
 p.melee={type:'melee',index,uses:Math.max(1,Math.round(q.life*lab.condition/100)),w:43,h:14}
 msg=q.name+' equipped';break
 }
 case 'mend':
 for(let g of Object.values(p.kit))g.life=g.max
 if(p.melee)p.melee.uses=meleeGear[p.melee.index].life
 msg='Gear and melee fully repaired';break
 case 'value':for(let k=0;k<lab.quantity;k++)p.valuables.push(treasure(lab.valuable))
 msg='Added '+lab.quantity+' × '+valuableNames[lab.valuable];break
 case 'collection':valuableNames.forEach((_,k)=>p.valuables.push(treasure(k)));msg='Added all valuables';break
 case 'credit':p.coins+=50000;msg='Added 50,000 coins';break
 case 'tradeTest':return inventory(true)
 case 'keys':
 for(let g of doors)if(g.cell&&g.h){p.cellKeys.add(g.code);if(g.code==='STAFF'){p.staffKeyUses=Math.max(p.staffKeyUses||0,5);p.hasMasterKey=true}}
 for(let k=floorGuns.length-1;k>=0;k--)if(floorGuns[k].type==='key'&&p.cellKeys.has(floorGuns[k].code))floorGuns.splice(k,1)
 msg='Keys and master card granted';break
 case 'westKey':
 p.cellKeys.add('STAFF');p.staffKeyUses=(p.staffKeyUses||0)+j;if(j>=5)p.hasMasterKey=true
 msg='Added +'+j+' security keycard uses (total '+p.staffKeyUses+')';break
 case 'westC4':p.westC4=true;msg='Confiscated C4 granted';break
 case 'westPower':setBankPower(!bank.power);msg=bank.power?'Airport backup power restored':'Airport power shut off';break
 case 'westBeacon':if(mapName==='westbridge'){setBankPower(true);wave=Math.max(wave,10);if(!p.beacon)westBeacon();msg='09R emergency beacon activated'}break
 case 'westAlarm':if(typeof westAlertAirport==='function'){westAlertAirport();msg='Security alarm triggered'}break
 case 'westOpenExits':for(let ex of extractSites)ex.wave=1;wave=Math.max(wave,10);if(typeof westBeacon==='function'&&!p.beacon)westBeacon();msg='All Westbridge exits unlocked';break
 case 'buddy':dropDelivery(p.crewBots[j]);if(p.crewBots[j])p.crewBots[j]=null;else joinCrew(j)
 msg=recruits[j][0][0]+(p.crewBots[j]?' recruited':' removed');break
 case 'ability':{
 let id=Math.floor(j/3),k=j%3,b=joinCrew(id)
 b[k]=!b[k];msg=recruits[id][k][0]+(b[k]?' enabled':' disabled');break
 }
 case 'squad':case 'maxBuddy':
 if(cmd==='squad'&&j===2){dropDelivery(p.crewBots[0]);p.crewBots=[];msg='Squad removed';break}
 recruits.forEach((row,id)=>{
 if(cmd==='maxBuddy'&&id!==j)return
 let b=joinCrew(id)
 if(cmd==='maxBuddy'||j===1)row.forEach((_,k)=>b[k]=true)
 })
 msg=cmd==='maxBuddy'?recruits[j][0][0]+' fully upgraded':j?'All companions maxed':'All companions recruited';break
 case 'ready':readyCrew();msg='Abilities ready on resume';break
 case 'conversion':
 p.convert=[0,1,-1][j];p.ranks.Reclaim=Number(j===1);p.ranks['Reserve swap']=Number(j===2);msg='Ammo conversion updated';break

 case 'toggle':
 lab['f'+j]=!lab['f'+j]
 if(j===6&&lab.f6){spectate.x=p.x;spectate.y=p.y;spectate.zoom=2.4;msg='Spectator: WASD fly · Shift fast · wheel zoom'}
 if(lab.f1){p.re=0;p.ammo[i]=cap(i)}
 if(lab.f2)for(let k=0;k<4;k++)p.bag[k]||=1
 break
 case 'speed':lab.speed=j;break
 case 'coins':case 'cash':case 'scrap':p[cmd]=read(cmd);break
 case 'h':p.h=Math.max(1,read('h'));p.max=Math.max(p.max,p.h);break
 case 'rich':p.cash+=10000;p.scrap+=500;break
 case 'heal':p.h=p.max;p.hit=0;break
 case 'wave':
 if(inBase()){msg='Deploy to a raid first';break}
 clearActive();queue=[];shots=[];deployed=deployed.filter(q=>q.i===6);blasts=[];wave=read('wave')-1;next()
 lab.side=read('direction')-1
 if(lab.side>=0)fronts=[lab.side]
 msg='Wave '+wave+' ready'+(lab.f5?' · spawns paused':'');break
 case 'finish':if(inBase()){msg='Deploy to a raid first';break}hordeQueue=[];left=rest=0;lab.f5=false;clearActive();msg='Wave ends on resume';break
 case 'clear':clearActive();msg='Active infected cleared';break
 case 'spawn':{
 if(inBase()){msg='Deploy to a raid first';break}
 let k=lab.kind=read('enemy'),n=lab.count=read('count'),before=z.length
 flow()
 let near=[]
 for(let r of [140,200,265,330,410])for(let a=0;a<6.28;a+=.22){
 let x=Math.round(p.x+Math.cos(a)*r),y=Math.round(p.y+Math.sin(a)*r)
 if(!playerBlocked(x,y)&&line(p,{x,y})&&clearRoute(p,{x,y}))near.push({x,y,street:true})
 }
 if(k===4)spawnHorde(clamp(n,15,50),near[0])
 else for(let a=0;a<n;a++){
  let kindArg=k===8?8:(k>=7&&k<=9)?0:((k===11||k===12)?1:k)
  let m=spawnOne(false,false,kindArg,near[a%near.length])
  if(!m)continue
  if(k===7||k===9)dressOfficer(m,k!==9,false)
  else if(k===11&&!m.bomber&&typeof makeAirportBomber==='function')makeAirportBomber(m)
  else if(k===12&&!m.security&&typeof makeAirportSecurity==='function')makeAirportSecurity(m)
 }
 msg=(z.length-before)+' infected spawned';break
 }
 case 'gun':{
 let g=read('weapon'),slot=slotOf(g)
 if(p[slot]!==g)leaveWeapon(slot)
 installWeapon(g,cap(g),packs[g]);p.aimItem=false;p.cd=0;msg=guns[g][0]+' equipped';break
 }
 case 'swap':equip(i===p.main?p.side:p.main);break
 case 'ammo':for(let g of [p.main,p.side])if(g!=null){p.reserve[g]=reserveMax(g);p.ammo[g]=cap(g)}p.re=0;break
 case 'reserve':p.reserve[i]=Math.min(reserveMax(i),read('ammo'));break
 case 'empty':p.bag.fill(0);p.aimItem=false;p.item=-1;break
 case 'item':lab.amount=read('amount');p.bag[j]+=lab.amount;p.item=j;msg='Added '+lab.amount+' × '+items[j][0];break
 case 'mod':case 'kit':case 'strip':
 if(cmd==='mod')fit(parts[j],has(parts[j][0]))
 else{p.mods[i]=[];if(cmd==='kit')for(let a of parts)if(compatible(a,i))fit(a,false)}
 addReserve(i,0);p.ammo[i]=cap(i);p.re=0;break
 case 'perk':addPerk(perks[j]);msg=perks[j][0]+' upgraded';break
 case 'bonus':p[j?'yieldBonus':'luck']++;break
 case 'max':
 for(let a of perks)for(let k=0;k<a[3];k++)addPerk(a)
 p.luck=p.yieldBonus=4;msg='All perks maxed';break
 case 'deal':setDeal(deals[read('deal')-1]?.[0]||null);break
 case 'choice':queue=[!!j];return upgrade()
 case 'travel':case 'coords':{
 if(inBase()){msg='Deploy to a raid first';break}
 let [name,x,y,b]=cmd==='travel'?labPlaces()[lab.place=read('place')]:['Coordinates',read('x'),read('y')]
 let spot=labSpot(x,y,b,420)
 if(!spot){msg='No clear floor nearby';break}
 Object.assign(p,spot);destination.x=-10000;guide=null;pin=null;lastShadow='';flow();prepareView()
 msg=name+' · '+p.x+', '+p.y;break
 }
 case 'rain':lab.rain=[-1,0,.24,1.24][j];break
 case 'cleanup':clearGround();bodies=[];blood=[];fragments=[];tracks=[];shells.length=0;wallBlood.length=0;msg='Remains cleared';break
 case 'resetLoot':for(let q of [...cars,...movers,...furnitureLoot])q.looted=false;msg='Furniture and trunks restocked';break
 case 'repair':
 for(let g of doors)if(g.wood){g.leaf=gateMax(g);if(g.h)g.h=g.leaf}else if(g.h)g.h=gateMax(g)
 break
 case 'remote':return j===2?fieldGear():j?shop():bench()
 case 'drop':{
 if(j>1){scatter(p,['cash','scrap','ammo','ammo'][j-2],[150,15,60,60][j-2],j===4?1:0);break}
 let spot
 for(let r=65;r<350&&!spot;r+=28)for(let a=0;a<6.28;a+=.34){
 let q={x:Math.round(p.x+Math.cos(a)*r),y:Math.round(p.y+Math.sin(a)*r)}
 if(clearBoxSpot(q)&&line(p,q)&&![...loot,...caches].some(n=>dist(q,n)<52)&&(!j||!shelter(q))){spot=q;break}
 }
 if(!spot){msg='Move to a clear street first';break}
 if(j)caches.push({...spot,type:'ammo',fall:10,phase:0});else loot.push(spot)
 msg=j?'Ammo inbound':'Supply box placed';break
 }
 }
 labPanel(msg)
}

citySteps.push(()=>{sideEntries();placeStreetLamps();layoutWater()});home();requestAnimationFrame(frame)

// Only called by the safehouse tab. Never replace a player's existing reserve.
function grantSafehouse(kind,j,v,read){
 const s=stores(),kit=profile.kit
 switch(kind){
 case 'Coins':profile.coins=read(kind);break
 case 'XP':profile.exp=read(kind);break
 case 'Salvage':s.parts=read(kind);break
 case 'Weapon':{
  const n=v.Weapon,key=slotOf(n)
  if(s.stock.length<rackSize())s.stock.push(n)
  else if(kit[key]==null)kit[key]=n
  else return 'Rack full · free a slot or upgrade power'
  return guns[n][0]+' added'
 }
 case 'Armor':{
  const a=labCatalog()[v.Armor],slot=a.slot
  const dest=s.armor[slot]?kit:s
  dest.armor??={};dest.gear??={}
  if(dest.armor[slot])return 'Both '+slot+' slots are occupied'
  const g=a.nv?nightVisionHelmet():wearable(slot,a.tier)
  g.name=a.model+(g.name.includes(' · ')?g.name.slice(g.name.indexOf(' · ')):'')
  g.model=a.model;dest.armor[slot]=a.tier+1;dest.gear[slot]=savedArmor(g)
  return a.model+(dest===s?' stored':' packed')
 }
 case 'Supply':s.supplies[v.Supply]+=v.Stack;break
 case 'Material':s.materials[v.Material]+=v.Stack;break
 case 'Upgrade':{
  if(j>=3){s[raidCare[j-3][4]]=true;break}
  const k=['grid','clinic','bunk'][j]
  s[k]=Math.min(2,s[k]+1);s.grid=Math.max(s.grid,s[k]);break
 }
 case 'Crew':{
  const crew=profile.crew
  if(!crew.owned.includes(v.Crew))crew.owned.push(v.Crew)
  crew.perks[v.Crew]=[true,true];crew.equipped??=v.Crew;break
 }
 case 'Skill':{
  const a=[...skillById.values()][v.Skill]
  profile.skills[a.id]=a.max;break
 }
 case 'Parts':
  s.grid=Math.max(1,s.grid);s.owned??={}
  s.owned[v.Parts]=parts.filter(a=>compatible(a,v.Parts)).map(a=>a[0]);break
 case 'Mission':
  if(s.ready)return 'Claim your existing reward first'
  if(s.done[v.Mission]&&v.Mission!==6)return 'Already completed'
  s.active=v.Mission;s.ready=true;break
 }
 return 'Safehouse updated · '+kind
}
