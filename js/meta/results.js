// Extraction results: a score per category, revealed one by one, then a grade.
// Carried valuables contribute to score and are kept for market trading.
// Score needed for 1 exp.
// 150% more XP than before: 800 points per XP became 320.
const EXP_PER_POINT=320
// Share of in-raid sales that turns into banked coins.
const COIN_RATE=.3
// Grade requirements are independent of XP and the extraction site's payout.
const grades=[['F-',0,1],['F',800,1],['F+',1500,1],['D-',2300,1],['D',3200,1],['D+',4200,1],
 ['C-',5800,2],['C',7600,3],['C+',9800,5],['B-',13000,7],['B',16500,9],['B+',20500,12],
 ['A-',25500,15],['A',31500,18],['A+',39000,22]]
function gradeFor(score,round=wave){
 let grade='F-'
 for(const [name,min,gate] of grades)if(score>=min&&round>=gate)grade=name
 return grade
}
function nextGradeHint(r){
 const next=grades[grades.findIndex(([name])=>name===r.grade)+1]
 return next?'Next grade '+next[0]+' · Wave '+next[2]+' · '+next[1].toLocaleString()+' pts':'Maximum grade'
}
function gradeColor(g){return {A:'#f2c14e',B:'#5aa6d6',C:'#d6dadb',D:'#e8893a',F:'#e0533c'}[g[0]]}
function runScore(){
 let rows=[]
 let mins=Math.floor(time/60)
 rows.push(['Waves survived',wave+(wave===1?' wave':' waves'),wave*300])
 rows.push([mapName==='sunburn'?'Time on Route 9':mapName==='westbridge'?'Time in terminal':'Time in the city',mins+' min '+String(Math.floor(time%60)).padStart(2,'0')+' s',mins*120+Math.floor(time%60)*2])
 rows.push(['Infected killed',kills+' kills',kills*12])
 let valuables=p.valuables.reduce((a,q)=>a+q.price,0)
 rows.push(['Loot collected',[p.cash&&'$ '+p.cash,p.valuables.length&&p.valuables.length+' valuables',p.sold&&p.sold+' sold'].filter(Boolean).join(' · ')||'Recovered',Math.round((p.looted||0)*.8+(valuables*18+(p.coins||0)*6)/coinScale)])
 let gear=0,parts=0
 for(let i of [p.main,p.side])if(i!=null){gear+=gunTier(i)*260;parts+=p.mods[i].length}
 for(let g of Object.values(p.kit))gear+=g.basic?60:(g.tier+1)*170
 if(p.melee)gear+=(meleeGear[p.melee.index].tier+1)*110
 gear+=parts*55
 rows.push(['Gear carried out',[p.main,p.side].filter(i=>i!=null).map(i=>guns[i][0]).join(' + ')+(parts?' · '+parts+(parts===1?' part':' parts'):''),gear])
 if(mapName!=='westbridge')rows.push(['Police cells looted',(p.cellsLooted||0)+' cells',(p.cellsLooted||0)*350])
 if(bank.vault)rows.push([mapName==='westbridge'?'Customs vault':'Bank vault',bank.vaultOpen?'Opened'+(p.vaultCrates?' · '+p.vaultCrates+' crates':''):'Untouched',(bank.vaultOpen?1200:0)+(p.vaultCrates||0)*220])
 let ranks=Object.values(p.ranks).reduce((a,b)=>a+b,0),built=p.built.reduce((a,l)=>a+l.length,0)
 rows.push(['Upgrades purchased',[ranks&&ranks+' perks',built&&built+' parts'].filter(Boolean).join(' · '),(ranks+built)*90])
 const objectives=[
  ['Survivor rescued',p.rescues||Number(rescueClose(p.events?.[2])||0),900],
  ['Carriers killed',p.carriers,120],
  ['Flight case salvaged',p.wreckRecovered,550],['Convoy recovered',p.convoyRecovered,450],
  ['Emergency relay answered',p.answered,250],
  ['Military drop recovered',p.airdrops,650],['Roaming horde eliminated',p.hordeCleared,1500],
  ['Secure rooms unlocked',p.strongrooms?.filter(r=>!r.gate.cell).length,450],
  ['Sealed cases opened',p.strongrooms?.filter(r=>r.open).length,350],
  ['Military transport breached',p.breachedA4,900],['Control tower online',p.beacon,700],
  ['Relay defended',p.relay?.done,1100],['Components recovered',p.components?.reduce((a,n)=>a+n,0),45]
 ]
 for(const [title,count,value] of objectives)if(count)rows.push([title,Number(count)===1?'Complete':'× '+Number(count),Number(count)*value])
 rows=rows.filter(row=>row[2]>0)
 let total=rows.reduce((a,r)=>a+r[2],0)
 // Only unspent yacht proceeds bypass the normal gear-sale fee and exit modifier.
 const face=Math.min(p.coins||0,p.yachtCoins||0)
 return {face,rows,total,grade:gradeFor(total),exp:Math.floor(total/EXP_PER_POINT),coins:face+Math.floor(((p.coins||0)-face)*COIN_RATE)}
}
function extracted(site=extractSites.at(-1)){
 heliLevel(0)
 let r=runScore()
 // The extraction point scales what you take home (boat −50%, west −20%, evac pad +15%).
 r.site=site;r.mult=site.mult;r.exp=Math.round(r.exp*site.mult);r.coins=r.face+Math.round((r.coins-r.face)*site.mult)
 r.kept=[]
 bankRoomKeys();recoverRaidGear(r)
 // Rewards are always banked; test runs (admin panel used) only skip the records.
 // Daily rewards wait at the radio. Rescues may have been paid before extraction.
 const beforeCoins=profile.coins,beforeExp=profile.exp
 bankFacilities(r);evacSurvivor(r);storeValuables(r)
 r.displayCoins=r.coins+profile.coins-beforeCoins+(p.rescues||0)*rescueCoins
 r.displayExp=r.exp+profile.exp-beforeExp+(p.rescues||0)*20
 profile.exp+=r.exp;profile.coins+=r.coins;profile.runs++;profile.extractions++;advanceIntro(true);crewReturn(true)
 if(!lab.used){
  if(r.total>profile.bestScore){r.record=true;profile.bestScore=r.total;profile.bestGrade=r.grade}
  homeRecord(true,site)
  profile.history.unshift({score:r.total,grade:r.grade,wave,kills,at:Date.now(),site:site.name});profile.history.length=Math.min(12,profile.history.length)
 }
 profile.activeRun=false
 saveProfile()
 playFX('staticBurst',.5);playFX('siren',.25,null,1.4)
 showResults(r)
}
function recoveryStrip(r){
 if(!r.recovered?.length)return ''
 const sorted=r.recovered.slice().sort((a,b)=>b.value-a.value)
 const face=sorted.reduce((n,q)=>n+q.value,0)
 return `<div class="haul"><header>VALUABLES STORED · ${sorted.length}<span>BASE VALUE &nbsp; ◈ ${money(face)}</span></header>
 <div>${sorted.map(({id,value},i)=>{
  const g=tradeGoods[id]
  return `<article style="--i:${Math.min(i,7)};--ink:${rarities[g.tier].color}"><img src="${marketArt(g)}"><span>${g.name}</span><b>◈ ${money(value)}</b></article>`
 }).join('')}</div></div>`
}
function showResults(r){
 screen('results',`<section class="results">
 <div class="rTop"><div><div class="k">RAID SUMMARY · ${mapName==='sunburn'?'SUNBURN':mapName==='city'?'BLACKWATER':'WESTBRIDGE'} · ${r.site.name.toUpperCase()}${lab.used?' · TEST RAID, RECORDS NOT KEPT':''}</div><div class="stamp">Extracted <i>successfully</i></div></div></div>
 <div class="rLeft">${recoveryStrip(r)}<div class="scoreRows">${r.rows.map(([name,detail,pts],i)=>`<div class="srow" data-i="${i}"><span>${name}<small>${detail}</small></span><b data-pts="${pts}">0</b></div>`).join('')}</div>
 <div class="total"><span>${r.record?'PERSONAL BEST':'TOTAL SCORE'}</span><b id="totalPts">0</b></div></div>
 <div class="rRight"><div class="gradeBox"><canvas class="raidPortrait"></canvas><div class="grade" id="grade"></div></div>
 <div class="mult ${r.mult<1?'down':'up'}">${r.site.name} · ${r.mult<1?'−'+Math.round((1-r.mult)*100):'+'+Math.round((r.mult-1)*100)}% XP, coins & valuables</div>
 <div class="kept"><b>${nextGradeHint(r)}</b><br>${r.kept.length?'Banked · '+r.kept.join(' · '):'Nothing bought came back with you'}</div>
 <div class="rewards"><div class="reward" id="rExp"><small>XP</small><b>+0</b></div><div class="reward cn" id="rCoin"><small>COINS</small><b>+0</b></div></div>
 <button class="go show" id="toBase" onclick="enterBase()">Return to safehouse ▶</button></div>
 </section>`)
 drawOperator(layer.querySelector(".raidPortrait"))
 const panel=layer.querySelector('.results')
 panel.querySelectorAll('.haul article').forEach((el,i)=>{
  if(i<5)el.onanimationstart=()=>{if(panel.isConnected)playFX('terminalKey',.09,null,.86+i*.05)}
 })
 let rows=[...layer.querySelectorAll('.srow')],totalEl=layer.querySelector('#totalPts'),running=0,step=0
 function count(el,from,to,ms,prefix='',done){
  let t0=performance.now()
  function f(now){if(!panel.isConnected)return;let k=Math.min(1,(now-t0)/ms),e=1-Math.pow(1-k,3);el.textContent=prefix+Math.round(from+(to-from)*e).toLocaleString('en-US');if(k<1)requestAnimationFrame(f);else done?.()}
  requestAnimationFrame(f)
 }
 function next(){
  if(mode!=='results'||!panel.isConnected)return
  if(step<rows.length){
   let row=rows[step++],b=row.querySelector('b'),pts=+b.dataset.pts
   row.classList.add('show');const list=row.parentNode;list.scrollTop+=Math.max(0,row.getBoundingClientRect().bottom-list.getBoundingClientRect().bottom);playFX('terminalKey',.13,null,1.08)
   count(b,0,pts,520,'',()=>{row.classList.add('done')})
   count(totalEl,running,running+pts,Math.min(500,3200/rows.length));running+=pts
   return setTimeout(next,Math.min(560,3400/rows.length))
  }
  setTimeout(()=>{
   if(mode!=='results'||!panel.isConnected)return
   let g=layer.querySelector('#grade');g.textContent=r.grade;g.style.setProperty('--tone',gradeColor(r.grade));g.parentNode.style.setProperty('--tone',gradeColor(r.grade));g.classList.add('slam')
   playFX('metal_thud1',.35,null,.85);playFX('latch',.21,null,.93,.08);layer.querySelector('.results').classList.add('shake')
   setTimeout(()=>{
    if(mode!=='results'||!panel.isConnected)return
    let e=layer.querySelector('#rExp'),k=layer.querySelector('#rCoin')
    e.classList.add('show');count(e.querySelector('b'),0,r.displayExp??r.exp,900,'+');playFX('snap',.14,null,1.16)
    setTimeout(()=>{if(!panel.isConnected)return;k.classList.add('show');count(k.querySelector('b'),0,r.displayCoins??r.coins,900,'+');playFX('coin',.22,null,.9)},350)

   },900)
  },450)
 }
 setTimeout(next,1100)
}
// Death: the raid's loot, XP and coins are lost.
function runLost(){
 heliLevel(0)
 if(profile.activeRun){if(p.fallen)homeRecord(false);crewReturn(false);profile.activeRun=false;profile.runs++;advanceIntro(false);saveProfile()}
}
