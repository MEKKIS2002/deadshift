// Price history is reproducible offline. Only holdings and the player's fills need saving.
const marketPeriod=6*3600000,marketRecovery=72*3600000
function marketBook(){return profile.exchange??={stock:{},fills:[]}}
function storeValuables(result){
 const stock=marketBook().stock,n=p.valuables.length
 for(const q of p.valuables){
  const id=tradeGoods.findIndex(g=>g.name===q.name)
  if(id>=0)stock[id]=(stock[id]||0)+1
 }
 if(n)result.kept.push(n+' valuables stored · Quartermaster market')
 p.valuables.length=0
}
function marketMove(id,at){
 const roll=seeded(Math.floor(at/marketPeriod)*43+id+1)
 // Use the second draw to decorrelate adjacent time buckets.
 const shock=roll()<.005
 return shock?(roll()<.5?-40:40):Math.floor(roll()*41)-20
}
function marketPressure(id,at){
 let units=0
 for(const f of marketBook().fills)if(f.id===id)units+=f.qty*clamp(1-(at-f.at)/marketRecovery,0,1)
 return units
}
// Every unit crosses the same price ladder, whether sold together or separately.
function marketQuote(id,qty,at){
 const base=tradeGoods[id].price*(1+marketMove(id,at)/100)*skill.appraise()
 const sold=marketPressure(id,at)
 const bid=n=>Math.max(1,Math.round(base*Math.max(.45,1-.04*(sold+n))))
 let total=0
 for(let j=0;j<Math.min(qty,14);j++)total+=bid(j)
 return {total:total+Math.max(0,qty-14)*bid(14),now:bid(0),next:bid(qty),pressure:Math.min(55,Math.round(sold*4))}
}
function marketOrder(basket,at){
 const stock=marketBook().stock,lines=[]
 let total=0,count=0
 for(const g of tradeGoods){
  const qty=basket[g.id]
  if(!Number.isSafeInteger(qty)||qty<1||qty>(stock[g.id]||0))continue
  const quote=marketQuote(g.id,qty,at)
  lines.push({id:g.id,qty,at,total:quote.total})
  total+=quote.total;count+=qty
 }
 return {total,count,lines}
}
function fillOrder(basket,expected,at=Date.now()){
 const book=marketBook(),order=marketOrder(basket,at)
 if(!inBase()||!order.count||expected!==order.total)return false
 for(const {id,qty} of order.lines)book.stock[id]-=qty
 book.fills=book.fills.filter(f=>at-f.at<marketRecovery).concat(order.lines)
 profile.coins+=order.total
 saveProfile();playFX('coin',.52)
 return true
}
const marketIcon=[]
function marketArt(g){return marketIcon[g.id]??=valuableSprite(g).toDataURL()}
function trendLine(id,at,large=false){
 const N=large?28:12,w=large?340:96,h=large?88:30
 const values=Array.from({length:N+1},(_,j)=>marketMove(id,at-(N-j)*marketPeriod))
 const ink=values[N]>=0?'#71d5ad':'#ef866e'
 const path=values.map((n,j)=>Math.round(w*j/N)+','+Math.round(h/2-n*(h-6)/80)).join(' ')
 return `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true"><polygon points="0,${h} ${path} ${w},${h}" fill="${ink}" opacity=".09"/><path d="M0 ${h/2}H${w}" stroke="#455457" stroke-dasharray="3 4"/><polyline points="${path}" stroke="${ink}" stroke-width="1.7" fill="none"/><circle cx="${w-2}" cy="${path.split(',').pop()}" r="2.5" fill="${ink}"/></svg>`
}
function openMarket(){
 if(!inBase())return
 const book=marketBook(),stock=book.stock,owned=g=>stock[g.id]||0
 let basket={},selected=tradeGoods.find(owned)?.id??3,filter='all',status='',sort='owned'
 const fmt=n=>n.toLocaleString('en-US')
 hubFrame('Market','Quartermaster', '<div class="exchange"></div>',tabBtn(false,'Shop','quartermaster()')+tabBtn(true,'Market','openMarket()')+tabBtn(false,'Storage','stashPage()'))
 const root=layer.querySelector('.exchange')
 function paint(){
  const at=Date.now(),scroll=root.querySelector('.mxList')?.scrollTop||0
  const rows=tradeGoods.map(g=>({...g,...marketQuote(g.id,basket[g.id]||0,at),move:marketMove(g.id,at)}))
  const order=marketOrder(basket,at),g=rows[selected],qty=basket[selected]||0
  const percent=n=>`<span class="${n<0?'mxRed':'mxGreen'}">${n>0?'+':''}${n}%</span>`
  const shown=rows.filter(a=>filter==='all'||(filter==='held'?owned(a):a.move>0))
  shown.sort((a,b)=>sort==='price'?b.now-a.now:sort==='move'?b.move-a.move:owned(b)-owned(a)||a.id-b.id)
  const next=new Date((Math.floor(at/marketPeriod)+1)*marketPeriod).toISOString().slice(11,16)
  const total=rows.reduce((sum,a)=>sum+owned(a),0)
  const value=rows.reduce((sum,a)=>sum+marketQuote(a.id,owned(a),at).total,0)
  const change=a=>a.pressure?`<small>−${a.pressure}% supply</small>`:''
  root.innerHTML=`<div class="mxTape"><div>IN STORAGE <b>${fmt(total)}</b></div><div>SELL VALUE <b class="mxGold">◈ ${fmt(value)}</b></div><div>ADVANCING <b class="mxGreen">${rows.filter(a=>a.move>0).length}</b></div><div>DECLINING <b class="mxRed">${rows.filter(a=>a.move<0).length}</b></div><div>NEXT QUOTE <b>${next} UTC</b></div></div>
  <div class="mxLeft"><div class="mxFilters">${[['all','All items'],['held','Owned'],['gain','Above base']].map(([k,v])=>`<button data-filter="${k}" class="${filter===k?'chosen':''}">${v}</button>`).join('')}<button data-action="bulk">Select all shown</button></div>
  <div class="mxRow mxLabels"><span></span><span>VALUABLE</span><button data-sort="owned">HELD</button><button data-sort="price">BID</button><button data-sort="move">MARKET</button><span>72 H</span></div>
  <div class="mxList">${shown.map(a=>`<div class="mxRow ${a.id===selected?'viewing':''}" data-row="${a.id}">
  <button class="mxCheck" aria-label="Select all ${a.name}" data-pick="${a.id}" ${owned(a)?'':'disabled'}>${basket[a.id]?basket[a.id]===owned(a)?'✓':'−':''}</button>
  <button class="mxName" data-view="${a.id}"><img src="${marketArt(a)}"><span>${a.name}<small>${a.category}</small></span></button>
  <b>${owned(a)||'—'}</b><b class="mxGold">${fmt(a.now)}${change(a)}</b>${percent(a.move)}${trendLine(a.id,at)}</div>`).join('')||'<p>No matching valuables</p>'}</div></div>
  <aside class="mxRight"><div class="mxFocus"><img src="${marketArt(g)}"><div><small style="color:${rarities[g.tier].color}">${rarities[g.tier].name} / ${g.category}</small><strong>${g.name}</strong><b class="mxGold">◈ ${fmt(g.now)}</b> &nbsp; ${percent(g.move)}</div></div>
  <div class="mxChart"><small>MARKET VS BASE &nbsp; / &nbsp; 7 DAYS</small>${trendLine(selected,at,true)}<div><span>7D AGO</span><span>BASE ${fmt(g.price)}</span><span>NOW</span></div></div>
  <div class="mxStats"><span>Supply discount <b>${g.pressure}%</b></span><span>Bid after sale <b>◈ ${fmt(g.next)}</b></span></div>
  <div class="mxQty"><button data-action="minus" ${qty?'':'disabled'}>−</button><b>${qty} / ${owned(g)}</b><button data-action="plus" ${qty<owned(g)?'':'disabled'}>+</button><button data-action="max" ${owned(g)?'':'disabled'}>Max</button></div>
  <p>Each copy sold lowers its next bid. Demand recovers over 72 hours.${skill.appraise()>1?' Appraiser adds 10%.':''}</p>
  <div class="mxOrder"><div><small>${status||'ORDER · '+order.lines.length+' TYPES'}</small><button data-action="clear">Clear</button></div>
  <button class="mxSell" data-action="sell" ${order.count?'':'disabled'}>Sell ${order.count} item${order.count===1?'':'s'} &nbsp; · &nbsp; ◈ ${fmt(order.total)}</button></div></aside>`
  root.querySelector('.mxList').scrollTop=scroll
  root.onclick=e=>{
   const b=e.target.closest('button'),d=b?.dataset||{},row=e.target.closest('[data-row]')
   if(!b&&!row||b?.disabled)return
   status=''
   if(d.filter)filter=d.filter
   if(d.sort)sort=d.sort
   if(row)selected=+row.dataset.row
   if(d.pick!=null)basket[selected]=basket[selected]?0:stock[selected]
   switch(d.action){
    case 'bulk':basket={};for(const a of shown)basket[a.id]=owned(a);break
    case 'clear':basket={};break
    case 'plus':basket[selected]=Math.min(owned(g),qty+1);break
    case 'minus':basket[selected]=Math.max(0,qty-1);break
    case 'max':basket[selected]=owned(g);break
    case 'sell':
     if(!fillOrder(basket,order.total)){status='PRICE CHANGED · REVIEW';break}
     status='SOLD '+order.count+'   /   +'+fmt(order.total)+' COINS'
     basket={};layer.querySelector('.wCoin').innerHTML=amount('coin',profile.coins)
   }
   paint()
  }
 }
 paint()
 let lastMinute=Math.floor(Date.now()/60000)
 refreshPanel=()=>{
  const now=Math.floor(Date.now()/60000)
  if(now!==lastMinute&&!Object.values(basket).some(Boolean)){lastMinute=now;paint()}
 }
}
