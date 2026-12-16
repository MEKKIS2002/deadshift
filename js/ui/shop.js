function vendOffer(q,i){
 let level=i>=9?['luck','yieldBonus','magnet','pouch'][i-9]:null,l=p[level]||0,max=i===12?3:4
 let [name,cost,desc]=i<4?items[i]:[
 ['First aid',80,'Restore up to 50 HP.'],
 ['Field pack',100,'Adds 30 sidearm rounds and up to 25 primary rounds.'],
 ['Basic vest',145,'Reduces damage by 6%. Lasts for 72 incoming damage.'],
 ['Basic boots',95,'Reduces damage by 1%. Lasts for 304 incoming damage.'],
 ['Basic gloves',90,'Reduces damage by 1%. Lasts for 340 incoming damage.'],


 ['Drop chance',175+150*l,'Raise the ammo drop chance by 0.5 percentage points per ammo type.'],
 ['Drop amount',175+150*l,'Add 1 round to every ammo drop from infected.'],
 ['Magnet',175+150*l,'Extend automatic pickup range by 16 pixels for cash, scrap and ammo.'],
 ['Utility pouch',[225,400,650][l],'Carry one additional throwable or energy drink.']
 ][i-4]
 let scrap=i===12?[5,9,14][l]:level?l+2:0
 let status=i<4?p.bag[i]+' held':level?'Level '+l+' / '+max:i===4?Math.ceil(p.h)+' / '+p.max+' HP':i===5?'Ammunition':'Equipment'
 let blocked=level&&l>=max?'Max level':i>=6&&i<=8&&p.kit[wearSlots[i-6]]?'Equipped':i===4&&p.h>=p.max?'Full health':!q.stock[i]?'Sold out':i<4&&carried()>=bagSize()?'Bag full':p.cash<cost?'Need cash':p.scrap<scrap?'Need scrap':''
 return {name,cost,desc,status,level,scrap,blocked}
}
function buyVend(q,i){
 if(mode!==q.type||!vendSlots(q).includes(i))return false
 let o=vendOffer(q,i)
 if(o.blocked)return false
 p.cash-=o.cost;p.scrap-=o.scrap;q.stock[i]--
 let last=q.vacancies.find(v=>v.i===i)
 q.vacancies.push({i,wait:(last?Math.max(...q.vacancies.filter(v=>v.i===i).map(v=>v.wait)):0)+(i===3?4:2)+Math.floor(rnd(3))})
 if(i<4)p.bag[i]++
 else if(i===4)p.h=Math.min(p.max,p.h+50)
 else if(i===5){grab({kind:'ammo',slot:0,n:30});grab({kind:'ammo',slot:1,n:25})}
 else if(i>=6&&i<=8){let slot=wearSlots[i-6];p.kit[slot]=wearable(slot,0,true)}


 else p[o.level]++
 return true
}
function shop(q){openVendor('shop',q)}
function fieldGear(q){openVendor('field',q)}
function openVendor(type,q){
 q=q||stations.filter(s=>s.type===type).sort((a,b)=>dist(p,a)-dist(p,b))[0]
 let ids=vendSlots(q),cols=ids.length/3,px=s=>pixelWords(s).outerHTML
 let code=k=>'ABC'[Math.floor(k/cols)]+(1+k%cols)
 let title=type==='shop'?'Supply depot':'Field gear'
 let unit=stations.filter(s=>s.type===type).indexOf(q)+1
 screen(type,'<div class="vend"><div class="vHead"><i></i>'+px(title)+'<small>UNIT 0'+unit+'</small><button onclick="play()">[ E ] EXIT</button></div>'+
 '<div class="vGlass" style="--cols:'+cols+'">'+ids.map((i,k)=>'<button class="vSlot" data-item="'+i+'" aria-label="'+vendOffer(q,i).name+'"><img alt="" src="'+productArt(i).toDataURL()+'"><span>'+code(k)+'</span><b></b></button>').join('')+'</div>'+
 '<div class="vPanel"><div class="vWallet"></div><div class="vScreen" aria-live="polite"></div><div class="vKeys"><i></i><div></div></div></div>'+
 '<div class="vBin"><span>▼ &nbsp; COLLECTION &nbsp; ▼</span></div></div>')
 let root=layer.querySelector('.vend'),slots=[...root.querySelectorAll('.vSlot')],bin=root.querySelector('.vBin')
 function select(k){
 let i=ids[k],o=vendOffer(q,i),wait=q.vacancies.find(t=>t.i===i)?.wait
 slots.forEach((el,j)=>{
 let n=q.stock[ids[j]]
 el.classList.toggle('chosen',j===k)
 el.classList.toggle('empty',!n)
 el.querySelector('b').textContent=n?'×'+n:'OUT'
 el.setAttribute('aria-disabled',!!vendOffer(q,ids[j]).blocked)
 })
 root.querySelector('.vWallet').innerHTML='<span>'+amount('cash',p.cash)+'</span><span>'+amount('scrap',p.scrap)+'</span><span>'+carried()+' / '+bagSize()+' BAG</span>'
 root.querySelector('.vScreen').innerHTML='<div class="vMeta">'+code(k)+' &nbsp; / &nbsp; '+(q.stock[i]?q.stock[i]+' IN STOCK':'REFILL IN '+wait+' WAVE'+(wait===1?'':'S'))+'</div>'+
 '<div class="vName">'+px(o.name)+'</div><div class="vStatus">'+o.status+'</div><div class="vDesc">'+o.desc+'</div>'+
 '<div class="vPrice">'+(o.cost?amount('cash',o.cost)+(o.scrap?' + '+amount('scrap',o.scrap):''):'—')+'</div><div class="vHint '+(o.blocked?'denied':'')+'">'+(o.blocked||'Click item to buy')+'</div>'
 }
 slots.forEach((el,k)=>{
 el.onmouseenter=el.onfocus=()=>select(k)
 el.onclick=()=>{
 select(k)
 if(!buyVend(q,ids[k])){playFX('snap',.23);return}
 let img=el.querySelector('img'),copy=img.cloneNode(),a=img.getBoundingClientRect(),b=root.getBoundingClientRect(),bottom=bin.getBoundingClientRect().bottom
 select(k);playFX('rack',.48,null,.87)
 copy.className='vDrop';Object.assign(copy.style,{width:a.width+'px',left:a.left-b.left+'px',top:a.top-b.top+'px'})
 root.append(copy)
 let dy=bottom-a.bottom-a.height*.08
 let frame=(offset,y,r,opacity=1)=>({offset,transform:'translateY('+y+'px) rotate('+r+'deg)',opacity})
 copy.animate([frame(0,0,0),frame(.12,2,-12),frame(.28,dy*.2,8),frame(.52,dy,19),frame(.63,dy-a.height*.18,9),frame(.74,dy,0),frame(.89,dy,0),frame(1,dy+5,0,0)],{duration:800}).onfinish=()=>copy.remove()
 setTimeout(()=>{if(root.isConnected){playFX('clang',.22,null,.78);bin.animate([{filter:'brightness(2.3)'},{filter:'none'}],240)}},415)
 }
 })
 select(0)
}




































