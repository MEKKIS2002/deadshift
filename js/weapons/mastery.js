// Model IDs are shared by both maps. Signature variants keep separate service records.
const serviceRanks=['Issued','Trained','Veteran','Elite','Master']
const serviceGoals=[0,25,100,250,500]
const serviceFinishes=[
 ['Factory','#98a7af','#444b51'],['Parkerized','#a3be92','#4e6547'],
 ['Burnished','#ecad79','#85432b'],['Glacier','#95d8f5','#396881'],['Black gold','#ffcc66','#96602b']
]
function serviceRecord(i){return profile.mastery?.[i]||{kills:0,heads:0,special:0,best:0,finish:0}}
function serviceRank(s){
 let n=0
 while(n<4&&s.kills>=serviceGoals[n+1]&&s.special>=[2,5,20,50][n])n++
 return n
}
function serviceTask(i){
 const id=frameGun(i)
 if(shotguns.includes(id))return 'Kills within 100 units'
 if([4,11].includes(id))return 'Blast kills'
 if([3,8,20,25].includes(id))return 'Kills beyond 150 units'
 if(sidearm(id))return 'Headshot kills'
 return 'Follow-up kills within 2s'
}
function recordGunKill(i,m,shot){
 if(!shot.vol||lab.used||inBase()||!guns[i])return
 const book=profile.mastery??={}
 const s=book[i]??=serviceRecord(i),old=serviceRank(s)
 const run=(p.gunRuns??={})[i]??={last:-10,chain:0}
 const head=shot.hitPart==='head'||shot.zone==='head',id=frameGun(i)
 const quick=time-run.last<=2
 run.last=time;run.chain=quick?run.chain+1:1
 s.kills++;if(head)s.heads++
 s.best=Math.max(s.best,run.chain)
 const range=Math.hypot(m.x-(shot.ox??p.x),m.y-(shot.oy??p.y))
 if(shotguns.includes(id)?range<100:[4,11].includes(id)?shot.blast:
   [3,8,20,25].includes(id)?range>150:sidearm(id)?head:quick)s.special++
 p.serviceDirty=true
 const rank=serviceRank(s)
 if(rank>old){
  p.promotion={i,rank,at:time}
  playFX('metal_thud1',.17,null,1.1,.08);playFX('brass',.18,null,1.15,.22)
 }
}
function saveService(){
 if(typeof p!=='undefined'&&p?.serviceDirty){saveProfile();p.serviceDirty=false}
}
window.addEventListener('pagehide',saveService)
const servicePins=[]
function servicePin(n){
 if(servicePins[n])return servicePins[n]
 const k=document.createElement('canvas');k.width=32;k.height=34
 const g=k.getContext('2d'),[,hi,lo]=serviceFinishes[n]
 const r=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)}
 for(let y=0;y<32;y++){
  const w=14-Math.max(0,Math.ceil((5-y)*1.5),Math.floor((y-22)*1.25))
  for(const [d,col] of [[0,'#070a0e'],[1,y<12?hi:lo],[3,'#152027'],[4,y%3?'#293337':'#20292e']])
   if(w>d)r(16-w+d,1+y,2*(w-d),1,col)
 }
 for(let y=0;y<30;y++){
  const w=13-Math.max(0,Math.ceil((4-y)*1.5),Math.floor((y-21)*1.25))
  if(w>2){r(16-w,y+2,2,1,hi);r(14+w,y+2,2,1,lo)}
 }
 for(let j=0;j<Math.max(n,1);j++)for(let x=0;x<16;x++){
  const y=23-j*4-Math.floor(Math.abs(x-7.5)*.6)
  r(8+x,y,1,3,lo);r(8+x,y,1,1,hi)
 }
 if(n===4)for(const [y,w] of [2,2,8,6,4,6].entries())r(16-w/2,4+y,w,1,'#fff1b0')
 else {r(13,7,6,2,hi);r(15,5,2,6,hi)}
 return servicePins[n]=k
}
function serviceHud(){
 const a=p.promotion
 if(!a||time-a.at>2.6)return
 const t=time-a.at
 c.save();c.globalAlpha=Math.min(1,t*6,(2.6-t)*3)
 c.drawImage(servicePin(a.rank),20,429,24,26)
 label(guns[a.i][0]+'  /  '+serviceRanks[a.rank].toUpperCase(),50,448,15,serviceFinishes[a.rank][1])
 c.restore()
}
function setServiceFinish(i,j){
 const s=profile.mastery?.[i]
 if(!s||!serviceFinishes[j]||serviceRank(s)<j)return
 s.finish=j;saveProfile();playFX('ltrifle_magin',.24);masteryPage(i)
}
function engraving(i){
 return String(profile.mastery?.[i]?.mark||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,5)
}
function engraveGun(i,input){
 const s=profile.mastery?.[i]
 if(!s||serviceRank(s)<4)return
 s.mark=input.value.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,5)
 saveProfile();playFX('metal_thud1',.25);masteryPage(i)
}
function masteryPage(i){
 const ids=guns.map((_,j)=>j).sort((a,b)=>serviceRecord(b).kills-serviceRecord(a).kills)
 i??=ids[0]
 const s=serviceRecord(i),rank=serviceRank(s),next=Math.min(4,rank+1)
 const color=serviceFinishes[rank][1],old=layer.querySelector('.serviceList')?.scrollTop||0
 const meter=(name,value,goal)=>`<div class="serviceMeter">${name}<b>${value} / ${goal}</b><div><i style="width:${Math.min(100,value/goal*100)}%"></i></div></div>`
 const rows=ids.map(j=>{
  const a=serviceRecord(j),n=serviceRank(a)
  return `<button class="${i===j?'on':''}" onclick="masteryPage(${j})"><img ${gunImg(j,null)}><span>${guns[j][0]}<small>${a.kills} KILLS</small></span><img src="${staticIcon(servicePin(n))}"></button>`
 }).join('')
 hubFrame('Weapon mastery','ARMORY',`<div class="serviceBook" style="--finish:${color}">
 <aside><header>Service record <b>${ids.filter(j=>serviceRank(serviceRecord(j))===4).length} / ${ids.length} mastered</b></header><div class="serviceList">${rows}</div></aside>
 <div class="servicePanel"><div class="serviceWall">
 <div class="serviceName"><small>${gunFamilies[i]} &nbsp; / &nbsp; ${serviceFinishes[s.finish][0]}</small><h2>${guns[i][0]}</h2></div>
 <svg viewBox="0 0 1000 560">${assemblyArt(i,[],null)}</svg>
 <div class="serviceBadge"><img src="${staticIcon(servicePin(rank))}">${serviceRanks[rank]}</div>
 ${rank===4&&s.finish?`<div class="stampGun"><input maxlength="5" aria-label="Engraving" placeholder="NW-${String(i).padStart(2,'0')}" value="${engraving(i)}" onkeydown="event.stopPropagation();if(event.key==='Enter')this.nextElementSibling.click()"><button onclick="engraveGun(${i},this.previousElementSibling)">Engrave</button></div>`:''}
 <button onclick="inspectService(this)">Inspect</button></div>
 <div class="serviceStats">${[['Kills',s.kills],['Headshots',s.heads],['Best chain',s.best]].map(([k,v])=>`<div>${k}<b>${v.toLocaleString()}</b></div>`).join('')}</div>
 <section><header>${rank===4?'Mastered':'Next rank &nbsp; / &nbsp; '+serviceRanks[next]}<b>${rank===4?'All finishes unlocked':serviceFinishes[next][0]+' finish'}</b></header>
 ${meter('Total kills',s.kills,serviceGoals[next])}${meter(serviceTask(i),s.special,[0,2,5,20,50][next])}
 </section>
 <div class="serviceOptions">${serviceFinishes.map(([name,hi,lo],j)=>`<button style="--hi:${hi};--lo:${lo}" class="${s.finish===j?'on':''}" onclick="setServiceFinish(${i},${j})" ${j>rank?'disabled':''}><i></i>${name}<small>${j>rank?serviceRanks[j]:s.finish===j?'Equipped':'Apply'}</small></button>`).join('')}</div>
 </div></div>`,tabBtn(false,'Armory',"stashPage('Weapons')"))
 pixelGunPreview(layer.querySelector('.serviceWall svg'))
 layer.querySelector('.serviceList').scrollTop=old
}
function inspectService(button){
 const item=button.parentNode.querySelector('.pixelGun')
 if(item.getAnimations().length)return
 playFX('cloth',.22);playFX('batrifle_cock',.12,null,.94,.37)
 item.animate([{transform:'none'},{transform:'translateX(6%) scale(1.34) rotate(-5deg)'},{transform:'translateX(-6%) scale(1.3) rotate(3deg)'},{transform:'none'}],{duration:1700,easing:'ease-in-out'})
}
