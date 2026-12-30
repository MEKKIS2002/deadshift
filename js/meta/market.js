// Price history is reproducible offline. Only holdings and the player's fills need saving.
const marketPeriod=6*3600000,marketRecovery=72*3600000
function marketBook(){return profile.exchange??={stock:{},fills:[]}}
function storeValuables(result){
 const book=marketBook(),stock=book.stock,n=p.valuables.length
 const recovered=result.recovered=[]
 const rate=Math.round((result.mult??1)*100)
 book.rates??={}
 for(const q of p.valuables){
  const id=tradeGoods.findIndex(g=>g.name===q.name)
  if(id<0)continue
  recovered.push({id,value:Math.round(tradeGoods[id].price*rate/100)})
  stock[id]=(stock[id]||0)+1
  if(rate!==100){
   const rates=book.rates[id]??={}
   rates[rate]=(rates[rate]||0)+1
  }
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
 for(const f of marketBook().fills)if(f.id===id&&f.at<=at)units+=f.qty*clamp(1-(at-f.at)/marketRecovery,0,1)
 return units
}
// Every unit crosses the same price ladder, whether sold together or separately.
function marketChange(id,at){
 // Match the bid before any personal Appraiser bonus.
 return Math.round((100+marketMove(id,at))*Math.max(.45,1-.04*marketPressure(id,at)))-100
}
// Stock from older saves has no extraction record and retains full value.
// Sell premium copies first, keeping price pressure shared across all rates.
function marketLots(id){
 const book=marketBook(),lots=Object.entries(book.rates?.[id]||{}).map(([rate,count])=>({rate:+rate,count}))
 const legacy=(book.stock[id]||0)-lots.reduce((n,l)=>n+l.count,0)
 if(legacy>0)lots.push({rate:100,count:legacy})
 return lots.sort((a,b)=>b.rate-a.rate)
}
function marketQuote(id,qty,at){
 const base=tradeGoods[id].price*(1+marketMove(id,at)/100)*skill.appraise()
 const sold=marketPressure(id,at),lots=marketLots(id)
 const bid=(n,rate)=>Math.max(1,Math.round(base*Math.max(.45,1-.04*(sold+n))*rate/100))
 const rate=lots[0]?.rate??100
 let total=0,n=0,nextRate=100
 for(const lot of lots){
  const take=Math.min(lot.count,qty-n),end=n+take
  // After fourteen sales the pressure floor applies to the entire remainder.
  for(;n<end&&n<14;n++)total+=bid(n,lot.rate)
  total+=(end-n)*bid(n,lot.rate)
  n=end
  if(take<lot.count){nextRate=lot.rate;break}
 }
 return {total,rate,lots,now:bid(0,rate),next:bid(qty,nextRate),pressure:Math.min(55,Math.round(sold*4))}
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
 for(const {id,qty} of order.lines){
  let remaining=qty
  for(const {rate,count} of marketLots(id)){
   const take=Math.min(count,remaining)
   if(rate!==100){
    if(take===count)delete book.rates[id][rate]
    else book.rates[id][rate]-=take
   }
   remaining-=take
   if(!remaining)break
  }
  book.stock[id]-=qty
 }
 book.fills=book.fills.filter(f=>at-f.at<marketRecovery+28*marketPeriod).concat(order.lines)
 profile.coins+=order.total
 saveProfile();saleFoley(order.count)
 return true
}
const marketIcon=[]
function marketArt(g){return marketIcon[g.id]??=valuableSprite(g).toDataURL()}
function trendLine(id,at,large=false){
 const N=large?28:12,w=large?340:96,h=large?88:30
 const values=Array.from({length:N+1},(_,j)=>marketChange(id,at-(N-j)*marketPeriod))
 const ink=values[N]>=0?'#71d5ad':'#ef866e'
 const range=Math.max(40,...values.map(Math.abs))
 const path=values.map((n,j)=>Math.round(w*j/N)+','+Math.round(h/2-n*(h-6)/(2*range))).join(' ')
 return `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true"><polygon points="0,${h} ${path} ${w},${h}" fill="${ink}" opacity=".09"/><path d="M0 ${h/2}H${w}" stroke="#455457" stroke-dasharray="3 4"/><polyline points="${path}" stroke="${ink}" stroke-width="1.7" fill="none"/><circle cx="${w-2}" cy="${path.split(',').pop()}" r="2.5" fill="${ink}"/></svg>`
}
function openMarket(id){
 if(roomLocked(6))return
 if(!inBase())return
 const book=marketBook(),stock=book.stock,owned=g=>stock[g.id]||0
 let receipt=null,basket={},selected=id??tradeGoods.find(owned)?.id??3,filter='all',status='',sort='owned'
 const fmt=n=>n.toLocaleString('en-US')
 quarterFrame(true,'<div class="exchange"></div>')
 const root=layer.querySelector('.exchange')
 function paint(){
  const at=Date.now(),scroll=root.querySelector('.mxList')?.scrollTop||0
  const rows=tradeGoods.map(g=>({...g,...marketQuote(g.id,basket[g.id]||0,at),move:marketChange(g.id,at)}))
  const order=marketOrder(basket,at),g=rows[selected],qty=basket[selected]||0
  const percent=n=>`<span class="${n<0?'mxRed':'mxGreen'}">${n>0?'+':''}${n}%</span>`
  const shown=rows.filter(a=>filter==='all'||(filter==='held'?owned(a):a.move>0))
  shown.sort((a,b)=>sort==='price'?b.now-a.now:sort==='move'?b.move-a.move:owned(b)-owned(a)||a.id-b.id)
  quarterSummary(true,at)
  root.innerHTML=`<div class="mxLeft"><div class="mxFilters">${[['all','All items'],['held','Owned'],['gain','Above base']].map(([k,v])=>`<button data-filter="${k}" class="${filter===k?'chosen':''}">${v}</button>`).join('')}<button data-action="bulk">Select all shown</button></div>
  <div class="mxRow mxLabels"><span></span><span>VALUABLE</span><button data-sort="owned">HELD</button><button data-sort="price">BID</button><button data-sort="move">MARKET</button><span>72 H</span></div>
  <div class="mxList">${shown.map(a=>`<div class="mxRow ${a.id===selected?'viewing':''}" data-row="${a.id}">
  <button class="mxCheck" aria-label="Select all ${a.name}" data-pick="${a.id}" ${owned(a)?'':'disabled'}>${basket[a.id]?basket[a.id]===owned(a)?'✓':'−':''}</button>
  <button class="mxName" data-view="${a.id}"><img src="${marketArt(a)}"><span>${a.name}<small>${a.category}${a.rate===100?'':' · '+a.rate+'% BASE'}</small></span></button>
  <b>${owned(a)||'—'}</b><b class="mxGold">${fmt(a.now)}</b>${percent(a.move)}${trendLine(a.id,at)}</div>`).join('')||'<p>No matching valuables</p>'}</div></div>
  <aside class="mxRight"><div class="mxFocus"><img src="${marketArt(g)}"><div><small style="color:${rarities[g.tier].color}">${rarities[g.tier].name} / ${g.category}</small><strong>${g.name}</strong><b class="mxGold">◈ ${fmt(g.now)}</b> &nbsp; ${percent(g.move)}</div></div>
  <div class="mxChart"><small>MARKET VS BASE &nbsp; / &nbsp; 7 DAYS</small>${trendLine(selected,at,true)}<div><span>7D AGO</span><span>BASE ${fmt(Math.round(g.price*g.rate/100))}</span><span>NOW</span></div></div>
  <div class="mxStats"><span>Owned <b>${owned(g)}</b></span><span>Bid after sale <b>◈ ${fmt(g.next)}</b></span></div>
  <div class="mxQty"><button data-action="minus" ${qty?'':'disabled'}>−</button><b>${qty} / ${owned(g)}</b><button data-action="plus" ${qty<owned(g)?'':'disabled'}>+</button><button data-action="max" ${owned(g)?'':'disabled'}>Max</button></div>
  ${g.lots.some(l=>l.rate!==100)?`<div class="mxLots">
   <div><small>Qty</small><small>Extraction</small><small>Base each</small></div>
   ${g.lots.map(({count,rate})=>`<div><b>${count}</b><span>${rate===100?'Full value':percent(rate-100)}</span><b>◈ ${fmt(Math.round(g.price*rate/100))}</b></div>`).join('')}
   ${g.lots.length>1?'<p>Highest value sells first.</p>':''}</div>`:''}
  ${skill.appraise()>1?'<p>Appraiser adds 10%.</p>':''}
  <div class="mxOrder"><div><small>${status||'ORDER · '+order.lines.length+' TYPES'}</small><button data-action="clear">Clear</button></div>
  <button class="mxSell" data-action="sell" ${order.count?'':'disabled'}>Sell ${order.count} item${order.count===1?'':'s'} &nbsp; · &nbsp; ◈ ${fmt(order.total)}</button></div></aside>`
  if(receipt){
   const lines=receipt.lines.slice().sort((a,b)=>b.total-a.total)
   root.querySelector('.mxRight').innerHTML=`<section class="saleSlip">
    <header>QUARTERMASTER <span>✓ SETTLED</span></header>
    <small>${receipt.count} SOLD &nbsp; / &nbsp; ${lines.length} ITEM TYPES</small>
    <strong>+ ◈ ${fmt(receipt.total)}</strong>
    <div class="saleLines">${lines.map(({id,qty,total},i)=>`<div style="--i:${Math.min(i,6)}"><img src="${marketArt(tradeGoods[id])}"><span>${tradeGoods[id].name} ×${qty}</span><b>${fmt(total)}</b></div>`).join('')}</div>
    <div class="saleBalance">WALLET <b>◈ ${fmt(profile.coins)}</b></div>
    <button class="mxSell" data-action="done">Back to market</button></section>`
  }
  root.querySelector('.mxList').scrollTop=scroll
  root.onclick=e=>{
   const b=e.target.closest('button'),d=b?.dataset||{},row=e.target.closest('[data-row]')
   if(!b&&!row||b?.disabled)return
   receipt=null;status=''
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
     receipt=order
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
