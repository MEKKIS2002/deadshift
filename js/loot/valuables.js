// The first six indices are used by the vault and existing raid rewards.
const tradeGoods=[
 ['Silver crown',10,'Collectibles',0],['Old compass',16,'Collectibles',0],
 ['Amber brooch',22,'Jewelry',1],['Gold watch',30,'Watches',2],
 ['Ruby seal',40,'Jewelry',2],['Star sapphire',50,'Jewelry',3],
 ['Field watch',18,'Watches',0],['Dive chronograph',48,'Watches',2],
 ['Pearl necklace',38,'Jewelry',1],['Emerald ring',66,'Jewelry',3],
 ['Film camera',27,'Electronics',1],['Pocket radio',14,'Electronics',0],
 ['Solid-state drive',36,'Electronics',2],['Foreign notes',12,'Currency',0],
 ['Silver dollars',26,'Currency',1],['Bearer bond',75,'Currency',3],
 ['First edition',34,'Collectibles',2],['Tin locomotive',23,'Collectibles',1],
 ['Moonphase watch',340,'Watches',4],['Imperial egg',520,'Collectibles',4],
 ['Pink diamond',680,'Jewelry',4],['Cocaine brick',34,'Contraband',2]
].map(([name,price,category,tier],id)=>({name,price:coinsFromLegacy(price),category,tier,id}))
const valuableNames=tradeGoods.map(g=>g.name)
function treasure(i=rollValuable()){
 const g=tradeGoods[i]
 return {type:'treasure',name:g.name,price:g.price,tier:g.tier,color:rarities[g.tier].color,angle:rnd(1),coke:i===21}
}
// Choose a rarity first so a lucrative room never increases legendary odds.
const valuablePools=[[0,1,2,6,8,10,11,13,14,17],[3,4,7,12,16],[5,9,15],[18,19,20]]
const valuableSources=[
 [/vault|bank|teller|deposit|cash|safe|register|exchange/i,[13,14,0,3,4,15,20]],
 [/duty.?free|jewel|boutique|luxury|perfume/i,[8,2,10,3,4,9,20]],
 [/luggage|baggage|suitcase|passenger|hotel|wardrobe|seat pocket/i,[6,8,10,13,17,3,7,9,18]],
 [/police|precinct|evidence|customs|security|patrol|seized|military/i,[6,11,1,12,4,5,18]],
 [/server|computer|office|filing|desk|administration|kiosk|electronics/i,[10,11,13,12,16,15,18]],
 [/dock|marina|harbou?r|pier|boat|cargo|freight|garage|maintenance|truck/i,[1,6,11,7,12,5,18]],
 [/home|apartment|house|residential|bedroom|nightstand|lodge/i,[17,8,0,2,16,3,9,19]]
]
// Keep generated scenery independent from the player's recent discoveries.
function variedFind(key,pool,favorites=[],remember=true){
 const last=remember?(p.recentFinds??={})[key]||[]:[]
 const available=pool.filter(id=>!last.includes(id))
 const choices=available.length?available:pool
 const local=choices.filter(id=>favorites.includes(id))
 const pick=local.length&&rnd(1)<.74?local:choices
 const id=pick[Math.floor(rnd(pick.length))]
 if(remember)p.recentFinds[key]=[id,...last].slice(0,Math.min(3,pool.length-2))
 return id
}
function rollValuable(source='',roll=rnd(1),remember=true){
 const n=roll/qualityFactor()
 const band=n<.001?3:n<.034?2:n<.19?1:0
 const favorites=valuableSources.find(([pattern])=>pattern.test(source))?.[1]
 return variedFind('valuable'+band,valuablePools[band],favorites,remember)
}
function looseTreasure(q){
 const room=inside(q.x,q.y)
 return treasure(rollValuable(room?.name||'',rnd(1),false))
}
// Hand-pixelled casework, enamel, jewellery and paper. Same sheet API as held gear.
function tradeSprite(i){
 const S=pixSheet(36,28),r=S.rect,b=S.box,ink='#101821',steel='#91a3ac',white='#edf2e5',gold='#d6a74d',gleam='#fff0aa',leather='#724934',blue='#294965'
 function disc(x,y,R,col){
  const rows=[]
  for(let j=-R;j<=R;j++){
   const w=Math.round(Math.sqrt(R*R-j*j))
   rows.push([y+j,x-w,x+w])
  }
  S.part(rows,col)
 }
 function glint(x,y){r(x-2,y,5,1,gleam);r(x,y-2,1,5,gleam);r(x,y,1,1,white)}
 function jewel(x,y,col){
  S.part([[-4,-3,3],[-3,-4,4],[-2,-5,5],[-1,-5,5],[0,-4,4],[1,-3,3],[2,-2,2],[3,-1,1],[4,0,0]].map(([j,a,d])=>[y+j,x+a,x+d]),col)
  r(x-2,y-2,4,2,shadeHex(col,.55));r(x,y,2,2,shadeHex(col,-.4));S.set(x-3,y-2,white)
 }
 if([6,7,18].includes(i)){
  const metal=i===18?gold:steel
  b(12,0,12,28,i===6?leather:metal,1)
  for(let y=1;y<28;y+=3){r(13,y,10,1,ink);r(16,y+1,4,1,i===6?'#b4875a':white)}
  b(27,11,4,6,metal,1);disc(18,13,11,metal);disc(18,13,9,ink);disc(18,13,8,i===6?'#dac99b':blue)
  for(let j=0;j<12;j++){let a=j*pi/6;S.set(18+7*Math.cos(a),13+7*Math.sin(a),i===6?ink:gleam)}
  if(i===7)for(const x of [14,22])disc(x,15,3,steel)
  if(i===18){disc(18,17,3,gold);disc(19,16,2,blue);glint(10,6)}
  for(let j=0;j<5;j++)S.set(18+j,13-j,i===6?ink:white)
  r(14,12,5,1,i===6?ink:white);r(17,12,2,2,'#e56e42')
 }else if(i===8){
  for(let j=0;j<17;j++){
   const a=-.6+j*.27
   disc(Math.round(18+13*Math.cos(a)),Math.round(11+9*Math.sin(a)),2,'#eddac0')
  }
  b(15,17,7,8,gold,2);jewel(18,22,'#49b4ac');glint(8,16)
 }else if(i===9){
  disc(17,16,10,gold)
  for(let j=-6;j<=6;j++)for(let x=-6;x<=6;x++)if(x*x+j*j<=36)S.set(x+17,16+j,null)
  b(11,3,14,10,gold,3);jewel(18,8,'#36b988');glint(13,5)
 }else if(i===10){
  b(4,5,7,4,steel);b(13,3,12,8,steel,2);b(2,7,32,17,steel,2);b(3,11,30,11,'#374047',1)
  b(15,5,8,4,ink);r(16,6,5,1,'#8ec9d4');b(4,9,6,4,gleam)
  for(let x=5;x<12;x+=2)r(x,14,1,6,ink)
  disc(20,16,9,ink);disc(20,16,7,steel);disc(20,16,5,blue);disc(20,16,3,ink);r(17,13,3,2,'#91e1ed');S.set(22,18,white)
  r(29,9,2,2,'#ec6944')
 }else if(i===11){
  r(26,1,2,12,steel);r(26,1,1,10,white);b(5,4,7,5,ink);b(2,7,31,18,'#69745a',2)
  b(4,9,26,5,ink);r(6,10,21,2,'#b6c69c');r(21,10,1,3,'#fc704a')
  for(let y=15;y<23;y+=2)r(5,y,15,1,ink)
  disc(26,18,4,steel);r(25,15,1,3,white)
 }else if(i===12){
  b(3,3,29,22,'#56656d',2);b(6,5,23,18,'#254f50')
  for(let x=8;x<29;x+=4)r(x,6,1,14,'#77926f')
  b(8,7,12,12,ink,1);r(10,9,8,3,steel);r(10,14,5,1,'#b1b9bf')
  for(let y of [7,14])b(21,y,6,6,'#39404b')
  for(let x=12;x<27;x+=2)r(x,22,1,3,gold)
  for(let x of [5,29])for(let y of [5,22])S.set(x,y,white)
 }else if(i===13||i===15){
  for(let j=0;j<(i===15?1:3);j++){
   const x=2+2*j,y=9-2*j
   b(x,y,28,15,i===15?'#e1cf97':'#8daa7b',1)
   r(x+2,y+2,24,10,i===15?'#806446':'#416351');r(x+3,y+3,22,8,i===15?'#f1dea7':'#a5c18c')
   disc(x+14,y+7,4,i===15?gold:'#517459')
   for(let u of [4,19])for(let v of [4,7,9])r(x+u,y+v,5,1,'#5d6948')
  }
  if(i===13){r(16,4,6,17,'#d9c494');r(17,4,2,16,white);r(16,11,6,2,'#a56743')}
  else{r(22,18,3,8,'#992e26');disc(23,17,4,'#be5140');S.set(22,16,gleam)}
 }else if(i===14){
  for(const [x,y,n] of [[11,18,4],[23,21,2],[28,13,1]]){
   for(let j=0;j<n;j++)b(x-7,y-j*3,15,5,steel,2)
   b(x-7,y-n*3+1,15,7,'#cdd8d3',3);r(x-3,y-n*3+3,7,2,'#879798');S.set(x,y-n*3+3,white)
  }
 }else if(i===16){
  b(7,3,22,23,leather,2);b(8,16,20,8,'#d6c394',1);r(10,21,16,1,'#9d805a')
  b(6,2,23,19,'#753537',1);r(10,3,2,17,ink)
  for(let y of [5,16])r(13,y,13,1,gold)
  for(let x of [13,25])r(x,5,1,12,gold)
  r(15,8,9,2,gleam);r(17,12,5,1,gold);r(22,22,2,5,'#bc4543')
 }else if(i===17){
  b(4,8,11,13,'#a24636');b(3,5,13,4,steel);b(6,10,6,6,blue);r(7,11,4,1,white)
  b(23,4,5,10,ink);b(22,3,7,4,gold);b(14,10,17,10,'#397574',2);b(3,18,30,4,'#bd4934')
  for(let x of [9,19,28]){disc(x,22,4,ink);disc(x,22,2,steel)}
  r(8,21,12,1,gold);r(17,11,2,7,gold)
 }else if(i===19){
  b(10,22,17,5,gold,2);disc(18,4,3,gold)
  S.part(Array.from({length:21},(_,k)=>{const w=Math.round(9*Math.sqrt(1-((k-10)/10)**2)*(.8+k*.02));return [k+3,18-w,18+w]}),'#268781')
  for(let y=7;y<22;y++){const w=Math.round(6*Math.abs(Math.cos(y*.38)));for(let x of [18-w,18+w])r(x,y,2,1,gold)}
  r(10,14,17,2,gold);jewel(18,14,'#ca335a');glint(13,9)
 }else if(i===20){
  for(let y=0;y<20;y++){
   const w=y<6?9+y:20-y
   r(18-w,4+y,w*2+1,1,ink)
   for(let x=1-w;x<w;x++)S.set(x+18,y+4,['#f2aad2','#bc5689','#82366a','#ffe2ee','#ed80b6'][(Math.floor(Math.abs(x+y*.38)/4)+(y<6?0:2)+(x<0?1:0))%5])
  }
  r(6,10,25,1,'#ffdcf0');glint(11,6);glint(25,12)
 }
 return S.canvas(true)
}
