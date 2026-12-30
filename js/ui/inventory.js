// Inventory-only overlays. Keep prize and ground sprites independent of the player's build.
function equippedIcon(i){
 let mods=p.mods[i]
 if(!mods.length)return prizes[i]??=prizeArt(i)
 let tile=prizeArt(i,true),g=tile.getContext('2d'),side=sidearm(i),j=i-firstSide
 let x=side?14-j%3:0,end=side?x+29+j%4*3:[2,7,8].includes(i)?61:i===1?51:58
 let start=side?x:i===1?11:4,y=side?12:14
 let slot=name=>mods.find(k=>slotOfPart(k)===name)
 let ink='#0b111b',dark='#273244',mid='#647381',rim='#b8c6c8',gold='#e6ac57',tone=rarity(i).color
 function r(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
 function plate(a,b,w,h,t=mid){
 r(a,b,w,h,ink);r(a+1,b+1,w-2,h-2,t);r(a+1,b+1,w-2,1,rim)
 }
 let sight=slot('Sight'),muzzle=slot('Muzzle'),mag=slot('Magazine'),rail=slot('Rail'),grip=slot('Grip'),stock=slot('Stock'),bag=slot('Storage')
 // Draw the fitted sight in place of the stock silhouette.
 if(sight){
 let a=side?x+6:26,h=side?7:10
 g.clearRect(0,0,64,h)
 r(a-5,h-1,16,2,ink)
 if(['scope','scout','range'].includes(sight)){
 let w=sight==='range'?24:sight==='scope'?20:16
 plate(a-4,h-5,10,5,dark);plate(a-7,h-8,w,5,dark)
 plate(a-8,h-9,5,7,mid);plate(a+w-12,h-9,6,7,dark)
 r(a+w-7,h-8,1,5,'#74cee1');r(a,h-10,4,3,ink);r(a+1,h-10,2,1,gold)
 }else if(sight==='iron'){
 r(a-4,h-4,3,4,ink);r(a+12,h-3,2,3,ink);r(a-4,h-4,2,1,gold)
 }else{
 let w=sight==='halo'?12:sight==='split'?10:8
 plate(a-3,h-6,w,6,dark);r(a-1,h-4,w-4,3,'#375e72');r(a+1,h-3,2,2,sight==='dot'?'#ff6758':'#65ffee')
 if(sight==='split')r(a+2,h-6,1,5,ink)
 }
 }
 if(slot('Offset')){plate(33,8,6,5,dark);r(35,10,2,2,'#ff613e')}
 if(stock){
 g.clearRect(0,10,18,12);plate(1,11,19,8,stock==='ridge'?'#977053':mid)
 r(0,11,4,11,ink);r(1,12,2,8,rim)
 if(stock==='hollow'||stock==='fold'){g.clearRect(5,14,9,3);r(stock==='fold'?14:8,13,2,6,dark)}
 if(stock==='steady')plate(4,9,13,5)
 if(stock==='focus')r(4,10,10,3,tone)
 }
 if(mag){
 let a=side?x+1:29,h=side?25:18
 if(mag==='drum'){
 let b=side?22:18
 r(a-3,b+2,14,8,ink);r(a-1,b,10,12,ink)
 r(a-2,b+3,12,6,mid);r(a,b+1,8,10,mid);r(a,b+3,8,6,dark);r(a+2,b+4,4,4,tone)
 }else if(mag==='box'){plate(a-4,h,16,10,dark);for(let k=0;k<4;k++)r(a-2+3*k,h+3,1,5,mid)}
 else if(side){r(a-2,25,12,5,ink);r(a-1,26,10,mag==='pad'?2:3,mag==='quick'?gold:mid);r(a,26,6,1,rim)}
 else{plate(a,h,8,mag==='ext'?12:9,dark);r(a+2,h+2,2,5,mid);r(a+1,mag==='ext'?27:24,6,2,mag==='quick'?gold:tone)}
 }
 if(grip){
 if(side){
 for(let k=0;k<3;k++)r(x+4-k,17+3*k,grip==='slim'?5:8,2,grip==='wrap'?'#bc8b56':dark)
 if(grip==='fork')r(x+10,21,9,2,mid)
 }else if(grip==='tube'){plate(39,16,21,8,dark);r(55,16,4,8,mid);for(let k=41;k<52;k+=3)r(k,18,1,5,mid)}
 else if(grip==='angle'||grip==='vector'){
 for(let k=0;k<7;k++)r(42+(grip==='angle'?k:-k),17+k,6,1,ink)
 r(40,17,12,2,mid);r(44,19,4,2,rim)
 }else if(grip==='rest'){for(let k=0;k<9;k++){r(44-k,17+k,3,1,mid);r(44+k,17+k,3,1,mid)}}
 else{plate(41,16,grip==='brace'?9:6,grip==='buffer'?7:11,dark);r(42,20,4,2,grip==='wrap'?gold:mid)}
 }
 if(rail){
 let a=side?end-14:41,b=side?16:8
 plate(a,b,13,5,dark);r(a+10,b+1,3,3,rail==='blink'?'#4daaff':rail==='laser'?'#ff4c3b':'#fff1b2')
 if(rail==='lamp')r(a+9,b,2,5,rim)
 }
 if(bag){
 let a=side?x+1:4,h=side?13:15
 plate(a,h,12,7,'#68594b')
 for(let k=0;k<3;k++)r(a+2+3*k,h+2,2,4,bag==='loop'?gold:bag==='bank'?'#65c8dc':bag==='rig'?rim:bag==='link'?tone:mid)
 }
 if(slot('Ammo'))r(side?x+17:28,side?12:14,5,2,({heavyRound:'#ff8854',pierceRound:'#83edff',tightRound:'#97da83',matchRound:'#f3d671'})[slot('Ammo')])
 if(slot('Trigger'))r(side?x+14:25,side?18:19,3,3,({rapid:'#ff8b51',race:'#fff187',control:'#62dcbb'})[slot('Trigger')])
 if(!muzzle)return tile.toDataURL()
 let w=({silencer:16,comp:8,iris:10,helix:11,veil:13,vent:10,tight:6,fan:7})[muzzle]||9
 let full=document.createElement('canvas');full.width=Math.max(64,end+w+1);full.height=30
 g=full.getContext('2d');g.drawImage(tile,0,0)
 let h=muzzle==='tight'?4:muzzle==='fan'?10:6
 plate(end-1,y-h/2,w+1,h,muzzle==='veil'?'#516879':dark)
 if(['vent','comp','helix'].includes(muzzle))for(let k=1;k<w-1;k+=3)r(end+k,y-2,1,4,ink)
 if(muzzle==='iris')r(end+w-3,y-2,2,4,'#78cbe7')
 r(end+1,y-2,1,4,mid);r(end+w-2,y-2,1,4,mid)
 return full.toDataURL()
}

// Inventory weapons reuse the workbench assembly drawing and its pixel pass,
// cropped to the weapon so it fills the slot. Rendered once per weapon and fitted parts.
const gunPortraits=new Map(),gunCaseSprites=new Map()
function gunCaseSprite(i,fit=null){const key=portraitKey(i,[],fit);if(!gunCaseSprites.has(key))benchIcon(i,[],fit);return gunCaseSprites.get(key)}
function portraitKey(i,mods,fit=fixedFitting(i)){return i+':'+(profile.mastery?.[i]?.finish||0)+':'+engraving(i)+':'+mods.join(',')+':'+(fit?.id||'')}
function benchIcon(i,mods,fit=fixedFitting(i)){
 let key=portraitKey(i,mods,fit)
 let hit=gunPortraits.get(key)
 if(hit&&hit!=='pending')return {src:hit,key}
 if(!hit){
  gunPortraits.set(key,'pending')
  let im=new Image()
  im.onload=()=>{
   // Shop, inventory, and armory use a lower-pixel-count icon pass (workbench keeps 320x180).
   let w=88,h=50,t=document.createElement('canvas');t.width=w;t.height=h
   let g=t.getContext('2d');g.drawImage(im,0,0,w,h)
   let img=g.getImageData(0,0,w,h),a=img.data,x0=w,y0=h,x1=0,y1=0
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    let k=(y*w+x)*4
    if(a[k+3]<21){a[k+3]=0;continue}
    let bias=((x^y)&1)?2:-2
    if(a[k+3]<200)a[k+3]=a[k+3]<85?125:255
    for(let j=0;j<3;j++)a[k+j]=Math.round((a[k+j]+bias)/14)*14
    if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y
   }
   g.putImageData(img,0,0)
   if(x1<x0){gunPortraits.delete(key);return}
   // Upscale by whole pixels so the browser never smooths the sprite.
   let cw=x1-x0+3,ch=y1-y0+3,out=document.createElement('canvas');out.width=cw*4;out.height=ch*4
   let og=out.getContext('2d');og.imageSmoothingEnabled=false
   og.drawImage(t,x0-1,y0-1,cw,ch,0,0,cw*4,ch*4)
   { // Keep the native pixel sprite alongside the enlarged menu portrait.
    let sc=document.createElement('canvas');sc.width=cw;sc.height=ch
    let sg=sc.getContext('2d');sg.imageSmoothingEnabled=false
    sg.drawImage(t,x0-1,y0-1,cw,ch,0,0,cw,ch)
    gunCaseSprites.set(key,sc)
    if(inBase()){
     displayDirty=true
     const wall=layer.querySelector('img[data-station="1"]')
     if(wall&&i===(benchMode?fittingGun:profile.kit.main??5))wall.src=serviceArt(1)
    }
   }
   let url=out.toDataURL();gunPortraits.set(key,url)
   for(let e of layer.querySelectorAll('img[data-gun="'+key+'"]'))e.src=url
  }
  im.onerror=()=>gunPortraits.delete(key)
  let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 560" width="640" height="360">'+assemblyArt(i,mods,fit)+'</svg>'
  svg=svg.replace(/<use\b[^>]*\/>|<use\b[^>]*>.*?<\/use>/gs,'').replace(/<filter\b.*?<\/filter>/gs,'')
  im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)
 }
 return {src:equippedIcon(i),key}
}
// The world sprites have different transparent margins. Fit the visible pixels
// once per source canvas, leaving the original sprites untouched.
const raidIcons=new WeakMap()
function raidIcon(sprite){
 if(raidIcons.has(sprite))return raidIcons.get(sprite)
 const {width:w,height:h}=sprite
 const pixels=sprite.getContext('2d').getImageData(0,0,w,h).data
 let left=w,top=h,right=-1,bottom=-1
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  if(pixels[(y*w+x)*4+3]<80)continue
  left=Math.min(left,x);right=Math.max(right,x)
  top=Math.min(top,y);bottom=Math.max(bottom,y)
 }
 if(right<0)return staticIcon(sprite)
 const icon=document.createElement('canvas')
 icon.width=right-left+1;icon.height=bottom-top+1
 icon.getContext('2d').drawImage(sprite,-left,-top)
 const src=icon.toDataURL()
 raidIcons.set(sprite,src)
 return src
}
function packIcon(q){
 if(q.type==='decor')return raidIcon(decorSprite(q.index))
 if(q.type==='component')return raidIcon(componentSprite(q.index))
 if(q.type==='backpack')return raidIcon(rolledPackSprite(q.index))
 if(q.type==='wear')return raidIcon(gearIcon(q))
 if(q.type==='packed')return raidIcon(q.art!=null?productArt(q.art):utilitySprite(q.slot))
 if(q.type==='dropped')return equippedIcon(q.i)
 let t=document.createElement('canvas');t.width=44;t.height=32;let g=t.getContext('2d')
 function r(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
 if(q.type==='melee')return raidIcon(meleeIcon(q.index))
 if(q.type==='note'||q.type==='thumb'){
 c.save();c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,44,32)
 if(q.type==='note')stickyNote(22,16,28,-.06);else{c.translate(22,16);c.scale(2,2);thumbArt({x:0,y:0,angle:-.3})}
 g.drawImage(cv,0,0,44,32,0,0,44,32);c.restore()
 }else if(q.type==='key'){
  if(q.code==='STAFF'){
   let master=!!(q.master||p.hasMasterKey)
   r(11,10,22,13,'#172028');r(12,11,20,11,master?'#2c333b':'#dde5eb')
   r(12,12,20,3,master?'#e6be2e':'#2c86c9');r(12,12,20,1,master?'#fff18a':'#6cd6ff')
   r(14,17,4,3,'#d9ad48');r(21,17,8,1,master?'#9aa6b2':'#465868');r(21,20,6,1,master?'#687684':'#788996')
   r(20,9,4,2,'#0b1116')
  }else{
   r(7,8,13,14,'#a67732');r(10,11,7,8,'#23313b');r(18,13,20,5,'#e2ae55');r(18,13,20,2,'#ffe48d');r(30,17,3,5,'#d39036');r(35,17,3,4,'#ecb96b')
  }
 }else if(q.type==='reserve'){
 for(let i=0;i<5;i++){let x=6+i*6;r(x,9,5,16,'#a8723f');r(x,9,2,15,'#d8b477');r(x+1,5,3,5,'#9e5b39');r(x,22,5,1,'#5b3827')}
 }else{
  let spr=valuableSprite(q)
  g.imageSmoothingEnabled=false
  g.drawImage(spr,2,0,40,32)
 }
 return raidIcon(t)
}
// The yacht pays face value. Haggler affects ordinary equipment sales.
function scrapPrice(n){return coinsFromLegacy(Math.max(1,n)*(p.haggle||1))}
// Keep backpack positions for this raid. Equipment and the drop zone stay separate.
function arrangeBackpack(list){
 const bag=layer.querySelector('.baggrid'),slots=[...bag.querySelectorAll('[data-id]')]
 const longSlots=slots.filter(el=>list[el.dataset.id].spare)
 for(const el of longSlots)slots.splice(slots.indexOf(el),1)
 const saved=p.bagLayout||{},layout={},used=new Map(),copies={}
 const [cols,rows]=packSpecs[currentPack()]
 const usable=cols*rows-packedGearCells()
 const pockets=Math.min(vestCapacity(),supplyCount())
 const vestSlots=slots.filter(el=>list[el.dataset.id].q.type==='packed').slice(0,pockets)
 for(const el of vestSlots){
  slots.splice(slots.indexOf(el),1)
  el.title=list[el.dataset.id].name
  el.setAttribute('aria-label',el.title)
 }
 bag.style.setProperty('--cols',cols)
 for(const el of layer.querySelectorAll('.packBelt [data-id]')){
  const v=list[el.dataset.id]
  el.title=v.name;el.setAttribute('aria-label',v.name)
  if(v.q.type==='reserve')el.classList.add('ammoCount')
 }
 for(const el of slots){
  const v=list[el.dataset.id],q=v.q
  const key=q.type+'-'+(q.index??q.slot??q.code??v.name)
  copies[key]=(copies[key]||0)+1
  v.uid=key+'-'+copies[key];el.title=v.name;el.setAttribute('aria-label',v.name)
  if(q.type==='reserve')el.classList.add('ammoCount')
  const k=saved[v.uid]
  if(Number.isInteger(k)&&k>=0&&k<usable&&!used.has(k)){used.set(k,el);layout[v.uid]=k}
 }
 let free=0
 for(const el of slots){
  const v=list[el.dataset.id]
  if(layout[v.uid]!=null)continue
  while(used.has(free))free++
  used.set(free,el);layout[v.uid]=free
 }
 p.bagLayout=layout
 const count=Math.max(usable,slots.length)
 bag.replaceChildren()
 const cap=vestCapacity()
 const section=(index,n,max)=>{
  const title=document.createElement('div')
  title.className='caseTitle'
  title.innerHTML=`<span>${fieldCatalog[index][0]}</span><b>${n} / ${max}</b>`
  const grid=document.createElement('div')
  grid.className='caseGrid'
  const row=document.createElement('div')
  row.className='caseRow'
  const gear=[...layer.querySelectorAll('.packBelt [data-id]')].find(el=>list[el.dataset.id].q.type==='fieldGear'&&list[el.dataset.id].q.index===index)
  if(gear){gear.classList.add('caseArt');row.append(gear)}
  row.append(grid)
  row.style.setProperty('--cell',Math.min(4.45,26.2/(vestSpecs[index]?(max<=6?max:max/2):cols))+'cqw')
  bag.append(title,row)
  return grid
 }
 if(cap){
  const rigGrid=section(currentVest(),pockets,cap)
  rigGrid.style.setProperty('--cols',cap<=6?cap:cap/2)
  const positions=p.pocketLayout||{},placed=new Map(),keys={}
  p.pocketLayout={}
  for(const el of vestSlots){
   const id=list[el.dataset.id].q.slot
   const key=id+'-'+(keys[id]=(keys[id]||0)+1)
   el.dataset.pocketKey=key
   const at=positions[key]
   if(at>=0&&at<cap&&!placed.has(at))placed.set(at,el)
  }
  const pinned=new Set(placed.values()),pending=vestSlots.filter(el=>!pinned.has(el))
  for(let i=0;i<cap;i++){
   const el=placed.get(i)||pending.shift()||document.createElement('div')
   if(!el.dataset.id)el.className='slot vacant'
   else p.pocketLayout[el.dataset.pocketKey]=i
   el.dataset.pocket=i
   el.classList.add('vestPocket');rigGrid.append(el)
  }
 }
 const packGrid=section(currentPack(),packUsed(),packCapacity())
 if(mode==='inventory'&&slots.length>0){
  const tidy=document.createElement('button')
  tidy.className='tidyBag';tidy.textContent='Compact'
  tidy.title='Close empty gaps without changing item order'
  packGrid.parentElement.previousElementSibling.insertBefore(tidy,packGrid.parentElement.previousElementSibling.lastChild)
  tidy.onclick=()=>{
   const cells=[...packGrid.children].filter(el=>el.dataset.place!=null)
   const filled=cells.filter(node=>node.dataset.id!=null)
   const free=cells.filter(node=>node.dataset.id==null)
   const ordered=filled.concat(free)
   ordered.forEach((node,k)=>{
    if(node.dataset.id!=null){
     layout[list[node.dataset.id].uid]=k
     if(+node.dataset.place!==k&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
      node.animate([{transform:'translateY(-4px)',filter:'brightness(1.7)'},{transform:'none',filter:'none'}],{duration:160,delay:Math.min(k,8)*22,easing:'steps(5)'})
    }
    node.dataset.place=k
   })
   packGrid.replaceChildren(...longSlots,...ordered)
   playFX('zip',.11,null,1.24);playFX('snap',.085,null,.92,.12)
  }
 }
 const places=cargoLayout(p.packGear||[])
 for(const el of longSlots){
  const v=list[el.dataset.id]
  el.style.gridArea=places.get(v.q)
  el.style.aspectRatio='auto'
  el.title=v.name;el.setAttribute('aria-label',v.name)
  packGrid.append(el)
 }
 for(let k=0;k<count;k++){
  const el=used.get(k)||document.createElement('div')
  if(!used.has(k))el.className='slot vacant'
  el.dataset.place=k;packGrid.append(el)
 }
 return (i,target)=>{
  const from=bag.querySelector('[data-id="'+i+'"]')
  if(!from||list[i].spare)return
  const pocket=from.dataset.pocket!=null,attr=pocket?'pocket':'place'
  const el=target.closest('[data-'+attr+']')
  if(!el||from===el)return
  const prev=bag.scrollTop,spacer=document.createComment('')
  const save=pocket?p.pocketLayout:layout
  const key=node=>pocket?node.dataset.pocketKey:list[node.dataset.id]?.uid
  if(key(el))save[key(el)]=Number(from.dataset[attr])
  save[key(from)]=Number(el.dataset[attr])
  if(el!==from){
   const old=from.dataset[attr]
   from.dataset[attr]=el.dataset[attr];el.dataset[attr]=old
   from.replaceWith(spacer);el.replaceWith(from);spacer.replaceWith(el)
  }
  bag.scrollTop=prev
  handleItem(list[i].q)
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)from.animate([{transform:'scale(.88)',filter:'brightness(1.6)'},{transform:'scale(1.04)'},{transform:'none',filter:'none'}],{duration:190,easing:'steps(6)'})
 }
}
function inventory(trade=false,focus=null){
 let list=[]
 function cell(tag,q,name,detail,cost,remove,tint='#a2b1bc',badge=''){
 if(!q)return `<div class="slot vacant"><small>${tag}</small>＋</div>`
 let id=list.push({q,name,detail,cost,remove,tint})-1
 let art=q.type==='fieldGear'?{src:raidIcon(fieldSprite(q.index))}:q.type==='dropped'&&p.mods[q.i]?benchIcon(q.i,p.mods[q.i]):{src:packIcon(q)}
 return `<div class="slot ${q.type==='component'?'material':''}" tabindex="0" data-id="${id}" draggable="${!!remove&&!trade}" style="--tone:${tint}"><small>${tag}</small><img draggable="false" ${art.key?`data-gun="${art.key}"`:''} src="${art.src}"><b>${name}</b><em>${trade&&cost&&q.type!=='treasure'?money(cost)+' ◈':badge}</em></div>`
 }
 let weapons=['main','side'].map((s,j)=>{
 let i=p[s],tag=j?'Sidearm':'Primary'
 if(i==null)return cell(tag)
 let other=p[j?'main':'side'],r=rarity(i),q={type:'dropped',i,purchased:p.purchased?.[s],fitting:p.fits?.[s],loaded:p.ammo[i],reserve:p.reserve[i]}
 return cell(tag,q,guns[i][0],`${r.name} · ${gunFamilies[i]||tag}${gunDesc(i)?'<br>'+gunDesc(i):''}<br>${power(i).toFixed(1)} damage × ${guns[i][5]} · ${Math.round(60/delay(i))} RPM<br>${q.loaded} / ${cap(i)} loaded<br>${q.reserve} / ${reserveMax(i)} reserve<hr>${fixedFitting(i)?'<strong>'+fixedFitting(i).name+' · Permanent</strong> '+fixedFitting(i).effect+'<br>':''}${p.mods[i].map(id=>{let a=partById.get(id);return '<strong>'+a[1]+'</strong> '+a[4]}).join('<br>')||(fixedFitting(i)?'':'No attachments')}`,other==null?0:scrapPrice([2,3,5,8,12,16][gunTier(i)-1]),other==null?null:()=>{if(p.gun===i)equip(other);p[s]=null;delete p.fits?.[s];delete p.ammo[i];delete p.reserve[i]},r.color,q.loaded+' / '+q.reserve)
 }).join('')
 let armor=['helmet','vest','gloves','boots'].map(s=>{
 let g=p.kit[s]
 return !g?cell(s):cell(s,g,g.name,g.slot==='vest'?`${g.guard}% guard · ${gearKg(g).toFixed(1)} kg · ${Math.ceil(g.life)}/${g.max} HP`:wearLabel(g),scrapPrice(g.basic?1:Math.max(2,(2+2*g.tier)*g.life/g.max)),()=>{delete p.kit[s];checkReserve()},rarities[g.tier].color,Math.ceil(g.life)+' / '+g.max)
 }).join('')
 let m=p.melee,h=m&&meleeGear[m.index]
 const melee=(m?cell('Melee',m,h.name,rarities[h.tier].name+' · '+h.damage+' damage · '+h.reach+' reach · '+m.uses+' uses left',scrapPrice(Math.max(1,(2+2*h.tier)*m.uses/h.life)),()=>p.melee=null,rarities[h.tier].color,m.uses):cell('Melee'))
 const utility=p.bag.map((n,i)=>Array.from({length:n},()=>cell(i>=firstMedicine?'Medicine':'Utility',{type:'packed',slot:i},items[i][0],items[i][2],scrapPrice(items[i][0]==='Frag grenade'||items[i][0]==='Medkit'?3:1),()=>{p.bag[i]--;p.aimItem=false},'#a8b0b5')).join('')).join('')
 const keysHeld=[...p.cellKeys].map(code=>stakeRoom(code)?cell('Rare key',{type:'key',code},code,stakeRoom(code).name+' · Extract to keep remaining uses.',0,null,'#efb958',stakeRoom(code).uses+' uses'):cell(code==='STAFF'?(p.hasMasterKey?'Master':'Pass'):'Cell',{type:'key',code},code==='STAFF'?(p.hasMasterKey?'Master Keycard':'Security Keycard'):code==='ARMORY'?'Armory key':'Key '+code,code==='STAFF'?'Stackable airport RFID pass ('+(p.staffKeyUses||0)+' uses left). Normal keycards add +1 use; Master Keycards found in staff areas add +5 uses.':code==='ARMORY'?'Unlocks the police armory.':'Unlocks police holding cell '+code+'.',0,()=>{p.cellKeys.delete(code);if(code==='STAFF'){p.staffKeyUses=0;p.hasMasterKey=false}},code==='STAFF'?(p.hasMasterKey?'#f2c45a':'#6ed8ff'):'#e4b96a',code==='STAFF'?(p.staffKeyUses||0)+' uses':'')).join('')+
 (p.bankNote&&!bank.vaultOpen?cell('Note',{type:'note'},'Sticky note','A yellow sticky note from a bank cabinet. Scribbled on it in pen: <b style="font-family:\'Segoe Print\',\'Comic Sans MS\',cursive;font-size:1.6cqw;color:#2a3a8a">'+bank.code+'</b>',0,null,'#f0d75e'):'')+
 (p.thumb&&!bank.vaultOpen?cell('Bank',{type:'thumb'},"Official's thumb",'Cut from the bank official. His print still opens the vault scanner.',0,null,'#c9a7a0'):'')
 const decor=(p.decorLoot||[]).map((id,i)=>cell('Furniture',{type:'decor',index:id},furnishings[id].name,'Extract to keep. Place in Safehouse renovations.',0,()=>p.decorLoot.splice(i,1),'#ffc568')).join('')
 const materials=(p.components||[]).map((n,j)=>{
  const a=components[j]
  return Array.from({length:n},()=>cell('',{type:'component',index:j},a.name,a.source+' '+a.use+' Extract to store it at the safehouse.',0,()=>p.components[j]--,'#adb2b5')).join('')
 }).join('')
 const field=[currentPack(),currentVest(),3,4].filter(i=>i!=null&&fieldActive(i)).map(i=>{
  const [name,,slots,kg,note]=fieldCatalog[i]
  return cell(vestSpecs[i]?'Utility vest':packSpecs[i]?'Pack':'Protection',{type:'fieldGear',index:i},name,note+(p.foundPack===i||p.foundVest===i?'':' Permanent unlock.'),0,null,'#92c9b4',kg+' kg')
 }).join('')
 let goods=p.valuables.map((q,i)=>cell('Valuable',q,q.name,'Extract to store this valuable at the Quartermaster market.',q.price,()=>p.valuables.splice(i,1),q.color,'◈')).join('')
 let ammo=['main','side'].map((s,j)=>{let i=p[s],bank=j?'sideBank':'bank',n=i==null?p[bank]:p.reserve[i]
 return cell(j?'Sidearm':'Primary',{type:'reserve',slot:1-j,n:Math.min(20,n)},n+' rounds',i==null?'Stored for the next weapon.':guns[i][0]+' · '+n+' / '+reserveMax(i)+' reserve. Drag to drop up to 20 rounds.',0,n?()=>{if(i==null)p[bank]-=Math.min(20,n);else p.reserve[i]-=Math.min(20,n)}:null)
 }).join('')
 let tabs=trade?'Night Exchange':'Inventory'
 const spare=(p.packGear||[]).map(q=>{
  const [w,h]=cargoSize(q)
  const [name,tier,info]=q.type==='wear'?[q.name,rarities[q.tier],wearLabel(q)]:
   q.type==='melee'?[meleeGear[q.index].name,rarities[meleeGear[q.index].tier],q.uses+' uses']:
   q.type==='backpack'?[fieldCatalog[q.index][0],rarities[fieldTier(q.index)],'Rolled up']:
   [guns[q.i][0],rarity(q.i),q.loaded+' / '+q.reserve]
  const art=cell('Backpack',q,name,tier.name+' · '+w+'×'+h+' · '+info,0,()=>p.packGear.splice(p.packGear.indexOf(q),1),tier.color)
  list.at(-1).spare=true
  return art
 }).join('')
 screen(trade?'trade':'inventory',`<div class="locker">
 <div class="rail"><strong>${tabs}</strong><span class="r-hp">${ICON.hp} ${Math.ceil(p.h)} / ${p.max}</span><span class="r-cash">${amount('cash',p.cash)}</span><span class="r-scrap">${amount('scrap',p.scrap)}</span><span class="r-coin">${amount('coin',p.coins)}</span><button class="selected">${trade?"Sell items":"Equipment"}</button><button onclick="crewPage(${trade})">Companions</button><button onclick="play()">Esc ×</button></div>
 <div class="rack"><div class="outfit"><h5>Loadout <span>${loadKg().toFixed(1)} KG &nbsp; −${Math.round(100*(1-loadPace()*woundPace()))}% SPD</span></h5>
 <div class="plates"><canvas class="operator" width="64" height="116"></canvas>${armor}</div>
 <div class="arms">${weapons}</div></div>
 <div class="carry">
 <div class="baggrid">${spare}${utility}${decor}${materials}${goods}</div>
 <div class="packBelt">${field}${melee}${ammo}${keysHeld}</div>
</div>
 <div><h5>${trade?'Sale':'Inspect'}</h5><div id="details"></div>
 ${trade?'<div class="note">NIGHT EXCHANGE<br>Valuables pay full base price. Extract to bank your coins.<br><br>Companions are hired and upgraded at the safehouse.</div>':`<h5>GPS</h5><canvas id="gps" width="260" height="260"></canvas>`}
 </div></div>
 <div class="dropzone">${trade?'Click an item to inspect & confirm sale (guns require 2 clicks to sell). Keep one weapon.':'↓ &nbsp; DROP ITEM'}</div></div>`)
 function snapshot(){return JSON.stringify([p.packGear,p.ammo,p.reserve,p.bank,p.sideBank,p.kit,p.melee,p.bag,p.components,p.decorLoot,p.valuables,[...p.cellKeys]])}
 let state=trade?'':snapshot(),rail=layer.querySelectorAll('.rail span')
 if(!trade)refreshPanel=()=>{
  let fields=['✚ '+Math.ceil(p.h)+' / '+p.max,'$ '+p.cash,'⚙ '+p.scrap,'◈ '+money(p.coins)]
  fields.forEach((s,i)=>{if(rail[i].textContent!==s)rail[i].textContent=s})
  if(drag<0&&state!==snapshot())inventory()
  let gps=layer.querySelector('#gps');if(gps)drawGps(gps)
 }
 drawOperator(layer.querySelector('.operator'))
 for(const node of layer.querySelectorAll('.plates [data-id],.arms [data-id]')){
  const v=list[node.dataset.id]
  node.title=v.name
  if(v.q.type==='wear')node.style.setProperty('--life',100*v.q.life/v.q.max+'%')
 }
 const rearrange=arrangeBackpack(list)
 let locked=false,details=layer.querySelector('#details'),drag=-1
 function inspect(i){
 let v=list[i]
 if(!v)return
 let fix=!trade&&v.q.type==='wear'&&p.kit[v.q.slot]===v.q&&v.q.life<v.q.max?repairCost(v.q):0
 let confirm=v.q.type==='dropped'
 details.innerHTML=`${trade&&v.cost?`<button id="sell">${v.q.type==='treasure'?'Sell at base price':'Sell for '+money(v.cost)} ◈</button>`:''}${fix?`<button id="fix" ${p.scrap<fix?'disabled':''}>Repair · ${amount('scrap',fix)}</button>`:''}<strong style="color:${v.tint}">${v.name}</strong><br>${v.detail}${fix?`<hr>Repairing restores full durability but lowers max to ${Math.max(1,Math.round(v.q.max*.85))}.`:''}${trade&&!v.remove&&v.q.type==='dropped'?'<hr>Keep one weapon equipped.':''}`
 if(!trade&&!v.spare&&['dropped','wear','melee'].includes(v.q.type)){
  const stow=document.createElement('button')
  stow.disabled=!cargoFits(v.q)
  stow.textContent=stow.disabled?'No space':'Pack · '+cargoSize(v.q).join('×')
  stow.onclick=()=>{
   if(state!==snapshot()||!cargoFits(v.q))return inventory()
   if(v.q.type==='dropped')removeHeldGun(v.q.i)
   else v.remove()
   ;(p.packGear??=[]).push(v.q)
   handleItem(v.q);inventory()
  }
  details.append(stow)
 }
 if(!trade&&v.q.type==='dropped'){
  const qty=[0,2,4,7,12,20,32][gunTier(v.q.i)]
  const scrap=document.createElement('button')
  scrap.textContent='Scrap +'+qty
  let armed=false
  scrap.onclick=()=>{
   if(!armed){armed=true;scrap.textContent='Destroy gun & fittings?';return}
   if(state!==snapshot())return inventory()
   if(v.spare)v.remove()
   else removeHeldGun(v.q.i)
   p.scrap+=qty;handleItem(v.q);inventory()
  }
  details.append(scrap)
 }
 if(!trade&&v.spare){
  details.insertAdjacentHTML('beforeend','<button id="equipSpare">'+(v.q.type!=='dropped'||p[slotOf(v.q.i)]==null?'Equip':'Swap')+'</button><button id="dropSpare">Drop</button>')
  details.querySelector('#equipSpare').onclick=()=>{if(state===snapshot())equipCargo(v.q);inventory()}
  details.querySelector('#dropSpare').onclick=()=>release(i,false)
 }
 if(v.q.slot==='vest' &&v.q.type==='wear'){
  const g=v.q,max=24+6*g.tier
  details.innerHTML+=`<div style="display:flex;gap:.4cqw;margin-top:.3cqw;font-size:1.15cqw">${plateSet(g).map((hp,j)=>`<div style="flex:1;background:#122029;padding:.36cqw;color:${hp?'#94cce7':'#ff9276'}">P${j+1} · ${hp?Math.ceil(hp)+' / '+max:'BROKEN'}<div style="background:#27363e;margin-top:.2cqw"><div style="background:currentColor;height:.34cqw;width:${100*hp/max}%"></div></div></div>`).join('')}</div>${g.perk||''}`
 }
 if(!trade&&v.q.type==='packed'&&v.q.slot>=firstMedicine){
  const id=v.q.slot
  details.insertAdjacentHTML('beforeend','<button id="useCare">Use · '+treatmentTimes[id-firstMedicine]+'s</button><span id="careReason"></span>')
  details.querySelector('#useCare').onclick=()=>{
   if(!p.bag[id]||state!==snapshot())return inventory()
   const reason=startTreatment(id)
   if(reason)details.querySelector('#careReason').textContent=reason
  }
 }
 if(!trade&&['packed','component'].includes(v.q.type)){
  details.insertAdjacentHTML('beforeend','<button id="dropOne">Drop item</button>')
  details.querySelector('#dropOne').onclick=()=>release(i,false)
 }
 let sb=details.querySelector('#sell'),armed=false
 if(sb)sb.onclick=()=>{if(confirm&&!armed){armed=true;sb.textContent=`Confirm sell ${v.name} (${money(v.cost)} ◈)`;sb.style.background='#7c312c';return}release(i,true)}
 if(details.querySelector('#fix'))details.querySelector('#fix').onclick=()=>{repairWear(v.q);inventory(false,v.q)}
 }
 function release(i,sale){
 if(!trade&&state!==snapshot())return inventory();let v=list[i];if(!v?.remove||sale&&!v.cost)return
 if(v.uid){
  const same=list.filter(a=>a.uid&&a.uid.slice(0,a.uid.lastIndexOf('-'))===v.uid.slice(0,v.uid.lastIndexOf('-')))
  const last=same.at(-1).uid
  if(last!==v.uid)p.bagLayout[v.uid]=p.bagLayout[last]
  delete p.bagLayout[last]
 }
 v.remove()
 if(sale){if(v.q.type==='treasure')p.yachtCoins=(p.yachtCoins||0)+v.cost;p.coins+=v.cost;p.sold=(p.sold||0)+1}
 else if(v.q.type==='reserve'){spill(p,'ammo',v.q.n,v.q.slot);let q=drops.at(-1);q.toss=null;q.height=0;q.repacked=true;q.ignored=36+16*p.magnet}
 else putOnFloor({...v.q,...dropSpot(),angle:-.3},false)
 if(sale)saleFoley();else handleItem(v.q)
 inventory(trade)
 }
 for(let e of layer.querySelectorAll('[data-id]')){
 let i=+e.dataset.id
 if(['dropped','wear','melee'].includes(list[i].q.type))gearHover(e,list[i].q,p,!list[i].spare)
 else if(list[i].q.type==='fieldGear')fieldCard(e,list[i].q.index)
 else{
  const {q,name,detail,tint}=list[i],good=q.type==='treasure'&&tradeGoods.find(g=>g.name===name)
  itemCard(e,()=>({title:name,tone:tint,kind:good?rarities[good.tier].name+' · '+good.category:q.type==='component'?'Material':e.querySelector('small')?.textContent,
   note:good?'Extract to sell at the market.':detail.replace(/<[^>]*>/g,' ')}))
 }
 e.onclick=()=>{locked=trade;inspect(i);for(let o of layer.querySelectorAll('.slot.picked'))o.classList.remove('picked');e.classList.add('picked')}
 e.ondragstart=ev=>{drag=i;handleItem(list[i].q,true);e.classList.add('inHand');ev.dataTransfer.setData('text/plain','gear');layer.classList.add('drag')}
 e.ondragend=()=>{clearAim();drag=-1;layer.classList.remove('drag')}
 }

 let aim=null
 function clearAim(){
  aim?.classList.remove('snapHere','badFit')
  layer.querySelector('.inHand')?.classList.remove('inHand')
  aim=null
 }
 layer.ondragover=e=>{
  if(drag<0)return
  e.preventDefault()
  const next=e.target.closest('[data-place],[data-pocket],.dropzone')
  if(next===aim)return
  aim?.classList.remove('snapHere','badFit');aim=next
  const src=layer.querySelector('.inHand')
  if(aim&&aim!==src)aim.classList.add(aim.matches('.dropzone')||src?.matches(aim.hasAttribute('data-place')?'[data-place]':'[data-pocket]')?'snapHere':'badFit')
 }
 layer.ondrop=e=>{
  clearAim()
  e.preventDefault()
  if(mode==='inventory'&&drag>=0){
   if(e.target===layer||e.target.closest('.dropzone'))release(drag,false)
   else rearrange(drag,e.target)
  }
  drag=-1;layer.classList.remove('drag')
 }
 if(trade&&!focus){
  details.innerHTML='<span style="color:#9eaab3">Click any item slot to inspect and sell it.</span>'
 }else{
  let start=focus?list.findIndex(o=>o.q===focus):0;start=start<0?0:start;inspect(start);layer.querySelector('[data-id="'+start+'"]')?.classList.add('picked')
 }
}

const recruits=[
 [['Scout',6500,'A dog that retrieves nearby cash, scrap, ammo and healing.'],['Dig',5200,'Finds a needed supply every 40–85 seconds.'],['Scent',3000,'Expands collection range from 130 to 225.']],
 [['Kite',9500,'A hovering escort that fires at visible infected.'],['Decoy',7200,'Drops a short, non-explosive lure near a crowd.'],['Overdrive',5800,'Reduces shot interval from 1.3 to 0.85 seconds.']],
 [['Axle',8000,'Wheeled builder. Patrols rooms and slowly repairs nearby doors and barricades.'],['Bulwark',8500,'Protects one nearby barricade for 60 seconds. Three-minute cooldown.'],['Restoration',6900,'Occasionally rebuilds a destroyed door nearby.']]
].map(row=>row.map(([name,cost,desc])=>[name,coinsFromLegacy(cost),desc]))
const teamImages=[]

// Hover is read-only. Clicks still control the action panel and drag targets.
function gearHover(el,item,kit,equipped){
 itemCard(el,()=>{
  const data=gearComparison(item,kit)
  if(!data)return
  const tier=item.type==='dropped'?rarity(item.i):rarities[item.type==='melee'?meleeGear[item.index].tier:item.tier]
  return {...data,kind:tier?.name,equipped,note:item.perk}
 })
}

// Item labels and comparisons share one popup across shops and both inventories.
function itemCard(el,info){
 el.removeAttribute('title')
 function hide(){
  const tip=layer.querySelector('.gearHover')
  if(tip?.owner===el)tip.remove()
 }
 function show(e){
  if(e.buttons||layer.classList.contains('drag'))return
  const data=info()
  if(!data)return
  layer.querySelector('.gearHover')?.remove()
  const tip=document.createElement('div')
  tip.owner=el;tip.className='gearHover'
  tip.style.setProperty('--edge',data.tone||'#a6bbbe')
  const node=(tag,text,cls='')=>{
   const child=document.createElement(tag)
   child.className=cls;child.textContent=text;tip.append(child)
   return child
  }
  const icon=el.querySelector('img')
  if(icon){const img=node('img','');img.src=icon.src;img.alt=''}
  node('small',data.kind||'Equipment')
  node('strong',data.title)
  if(data.rows){
   const table=node('div','','inspectStats')
   const cell=(value,cls='')=>table.appendChild(node('span',value??'—',cls))
   table.classList.toggle('single',data.equipped)
   cell('STATS')
   if(!data.equipped)cell('HELD')
   cell(data.equipped?'EQUIPPED':'NEW')
   for(const [name,next,held,lower] of data.rows){
    cell(name)
    if(!data.equipped)cell(held)
    const d=data.equipped?0:statChange(next,held,lower)
    cell((d>0?'↑ ':d<0?'↓ ':'')+next,d>0?'positive':d<0?'negative':'current')
   }
  }
  if(data.note)node('div',data.note,'inspectNote')
  layer.append(tip)
  const r=el.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight
  const x=r.right+w+14<innerWidth?r.right+10:r.left-w-10
  tip.style.left=clamp(x,4,innerWidth-w-4)+'px'
  tip.style.top=clamp((r.top+r.bottom-h)/2,4,innerHeight-h-4)+'px'
 }
 el.addEventListener('pointerenter',show)
 el.addEventListener('focus',e=>{if(el.matches(':focus-visible'))show(e)})
 for(const event of ['blur','pointerleave','pointerdown','dragstart','pointercancel'])el.addEventListener(event,hide)
}
function fieldCard(el,i){
 itemCard(el,()=>{
  const [title,,slots,kg,note]=fieldCatalog[i],pack=packSpecs[i],vest=vestSpecs[i]
  const held=pack?currentPack():vest?currentVest():null
  const rows=pack||vest?[[pack?'Grid cells':'Pockets',pack?packCapacity(i):vest,pack?packCapacity(held):vestSpecs[held]],['Weight kg',kg,fieldCatalog[held]?.[3],true]]:null
  if(pack)rows.splice(1,0,['Utility slots',3+slots,3+fieldCatalog[held][2]])
  return {title,note,kind:pack?'Backpack':vest?'Utility vest':'Protection',tone:rarities[fieldTier(i)]?.color,rows,equipped:held===i}
 })
}
layer.addEventListener('scroll',()=>layer.querySelector('.gearHover')?.remove(),true)
