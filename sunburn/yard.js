// Local coordinates. Bake stone, painted metal and the drainage channel once per map.
let washArt
function sunYard({trim,shade,grit,rand,sage,room,edge,prop,crate,lootAt}){
 const coal='#302c29',gold='#e6ab45',ivory='#e4d8bb',red='#a34332',steel='#666f70'
 function bluff(x,y,w,h){
  const seed=rand(4)
  for(let j=0;j<w;j+=4){
   const u=Math.sin(j/w*pi),lip=Math.floor(u*h*.32)+rand(4)
   box(x+j-5,y-lip+9,6,h*.7+lip*2,'#5f392675')
   box(x+j,y-lip,4,h*.64+lip*2,'#71402c')
   box(x+j,y-lip+2,4,h*.55+lip*2,'#a15c38')
   box(x+j,y-lip+3,4,h*.48+lip*2,'#bf7645')
   if((j+seed)%23<6)box(x+j,y-lip+5,3,h*.4+lip*2,'#ca8a55')
   box(x+j,y-lip,4,3,'#f1be7d')
  }
  for(let i=0;i<w/4;i++)box(x+rand(w),y+rand(h*.58),3+rand(9),2,'#82402a62')
  furnitureRect(x,y,w,Math.ceil(.73*h))
 }
 for(let x=-1078;x<2300;x+=138)for(const y of [0,1540]){
  if(rand(5)===0){sage(x+52,y+22,rand);continue}
  bluff(x,y,68+rand(68),24+rand(17))
 }
 for(let y=50;y<1180;y+=126)for(const x of [-1079,2253]){
  if(rand(4))bluff(x,y,44+rand(22),70+rand(32))
  else sage(x+28,y,rand)
 }
 // Shallow walkable wash. Wheel crossings line up with the yard entrances.
 for(let y=50;y<1230;y+=4){
  const x=38+Math.round(Math.sin(y/84)*7)
  box(x-31-rand(22),y,134,4,'#d1aa74');box(x-9,y,63,4,'#b38356')
  box(x,y,49,4,'#835a3b');box(x+8,y,37,4,'#926a49')
  box(x+14+rand(22),y,rand(8)+2,2,'#e5b776')
  if(y%20===10){trim(x+51,y,13,19,'#b9aa91');box(x+6,y,5,3,'#dda677')}
 }
 for(const y of [280,700,1150]){
  shade(9,y-45,109,90,7);trim(9,y-45,109,90,'#b4a490')
  for(const v of [-42,-13,14,38])box(11,y+v,105,2,'#675f56')
  for(const v of [-45,39])for(let x=13;x<104;x+=18)box(x,y+v,10,5,gold)
 }
 box(126,96,511,531,'#7d7466');grit(126,96,511,531,6800)
 for(const dy of [0,42])for(let u=0;u<407;u+=3){
  const y=134+dy+Math.round(u*u/680)
  box(132+u,y,4,7,'#322d2938');box(132+u,y,2,1,'#24233252')
 }
 trim(172,132,217,62,steel)
 for(let i=0;i<14;i++){
  const x=176+i*15
  box(x,136,2,54,coal);box(x+2,136,2,54,'#b2b7ac')
  for(let y=140;y<188;y+=5)box(x+6,y,5,2,'#38434a')
  for(const y of [132,189])box(x,y,9,5,gold)
 }
 label('CAT   /   80K MAX',281,166,14,ivory,'center')
 room('Weighmaster',172,215,112,89,true,'#575652')
 edge(172,215,112,false,[228,'window',29]);edge(172,215,89,true);edge(284,215,89,true);edge(172,304,112,false,[230,'open',26])
 prop('desk',181,233,75,21,'Weigh tickets');trim(203,230,29,14,coal);box(208,234,18,5,'#7eaf78')
 sunSwitches.push({kind:'scale',x:279,y:211})
 room('Trading post',455,119,155,175,true,'#87684c',16)
 edge(455,119,155,false);edge(455,119,175,true,[214,'window',32]);edge(610,119,175,true)
 edge(455,294,155,false,[534,'open',35])
 prop('pantry',465,129,134,22,'Trading supplies')
 trim(462,183,21,62,red);furnitureRect(462,183,21,62)
 for(let i=0;i<14;i++)box(464+i*10,297,10,15,i%2?ivory:red)
 label('TRADING POST',540,277,13,ivory,'center')
 trim(619,142,30,80,steel);furnitureRect(619,142,30,80)
 for(let y of [159,183,207]){dot(634,y,11,ivory);dot(634,y,4,red)}
 for(let x=620;x<648;x+=6)box(x,143,2,78,'#303334aa')
 function diagonal(x,y,w,h,a,paint){
  rot(x,y,a,()=>{shade(-w/2,-h/2,w,h,14);paint()})
  for(let i=0;i<w;i+=16){
   const n=Math.min(16,w-i),k=i+n/2-w/2
   furnitureRect(Math.round(x+Math.cos(a)*k-n/2),Math.round(y+Math.sin(a)*k-h/2),n,h)
  }
 }
 for(const [x,y,tone,title] of [[300,394,ivory,'SUNBURN'],[298,538,'#537280','RT 9  /  FREIGHT']]){
  diagonal(x,y,216,58,.21,()=>{
   for(const u of [-98,-76,82])trim(u,-33,16,66,coal)
   trim(-108,-29,216,58,tone)
   for(let u=-102;u<104;u+=9){box(u,-24,2,46,'#211d1e44');box(u+2,-24,2,46,'#fff9ce5c')}
   box(-97,-9,194,18,y===394?red:'#b8883b');label(title,0,4,13,ivory,'center')
   for(const u of [-106,100])for(const v of [-24,14])trim(u,v,6,10,steel)
   grit(-104,-26,208,52,260)
  })
  lootAt(x-26,y-22,52,44,'Freight cargo')
 }
 diagonal(457,429,78,54,.21,()=>{
  trim(-39,-27,78,54,red);trim(4,-23,16,46,'#2d4049')
  box(7,-20,4,36,'#678493');trim(-32,-21,30,42,'#ba543b')
  for(let y=-17;y<18;y+=7)box(-29,y,23,2,'#8b362b')
  for(const v of [-24,17])box(33,v,5,7,ivory)
  for(const v of [-33,25])trim(0,v,7,8,steel)
 })
 trim(526,351,108,237,'#9e9180');box(528,354,104,6,gold)
 for(let y=535;y<587;y+=5)box(530,y,101,2,'#706a61')
 for(const y of [379,423])crate(543,y,38,36,'Freight crate')
 for(let y=378;y<467;y+=37){dot(607,y,14,coal);dot(607,y,11,y===378?red:steel);furnitureRect(595,y-12,24,24)}
 for(let y=468;y<537;y+=16){dot(530,y,8,coal);dot(530,y,4,steel)}
 furnitureRect(523,465,14,74)
 // Tower and salvage yard.
 dot(1444,213,44,'#391f2355');dot(1460,191,41,coal);dot(1460,191,37,steel);dot(1460,189,33,'#8aabae')
 for(let u=-20;u<=20;u+=10)box(1460+u,165,2,48,'#d9f2e53d')
 label('H₂O',1460,194,15,coal,'center');furnitureRect(1426,157,68,68)
 for(let y=220;y<271;y+=7)box(1454,y,12,5,'#546669')
 sunSwitches.push({kind:'valve',x:1460,y:272})
 for(let r of [12,9,4])dot(1460,272,r,r===9?coal:red)
 diagonal(2161,495,60,120,.13,()=>{
  trim(-30,-60,60,120,'#875437');trim(-26,-46,52,84,'#282525')
  for(const v of [-35,0,30]){box(-27,v,54,4,'#6e5145');trim(-15,v+5,31,12,'#403933')}
  grit(-26,-56,52,112,200)
 })
 for(let y=610;y<711;y+=28){dot(2130,y,14,coal);dot(2130,y,7,'#756d61');furnitureRect(2117,y-13,26,26)}
 for(let x=2084;x<2172;x+=40){dot(x,378,17,steel);dot(x,378,13,red);furnitureRect(x-15,363,30,30)}
 lootAt(2131,435,60,120,'Salvage tools')
 // Telephone and a wreck with a clear centre aisle and two access steps.
 trim(752,1184,32,34,'#466978');trim(756,1187,24,24,coal);box(758,1189,6,19,ivory)
 for(let i=0;i<9;i++)box(767+i%3*3,1194+Math.floor(i/3)*4,2,2,steel)
 furnitureRect(752,1184,32,34);sunSwitches.push({kind:'phone',x:769,y:1219})
 const start=walls.length
 rot(955,1226,-.12,()=>bus(0,0,false,'#738fa0'))
 const coach=buses.at(-1)
 coach.x=955+sunX;coach.y=1226+sunY
 function offset(q){
  const x=q.x,y=q.y
  q.x=Math.round(955+x*Math.cos(.12)+y*Math.sin(.12))
  q.y=Math.round(1226+y*Math.cos(.12)-x*Math.sin(.12))
 }
 for(const g of coach.panes){offset(g);g.x+=sunX;g.y+=sunY}
 for(const r of walls.splice(start)){
  for(let i=0;i<r.w;i+=14){
   const w=Math.min(14,r.w-i),q={...r,x:r.x+i+w/2,y:r.y+r.h/2,w}
   offset(q);q.x-=w/2;q.y-=q.h/2;walls.push(q)
  }
 }
 // A wreck and displaced barriers close the highway.
 diagonal(-950,1376,208,64,.49,()=>{
  trim(-104,-32,208,64,steel);sunDiesel(-100,-32,trim)
  trim(50,-30,52,60,red);trim(75,-24,15,48,'#35414a');grit(48,-27,48,54,145)
 })
 for(const [x,y] of [[-1050,1261],[-944,1475],[2184,1252],[2184,1469]]){
  trim(x,y,98,25,'#9d978b');furnitureRect(x,y,98,25)
  for(let u=5;u<94;u+=16)box(x+u,y+6,8,10,gold)
 }
 rot(2146,1375,pi/2,()=>{
  shade(-45,-103,90,206,13)
  sunFreight(-45,-103,false,trim)
 })
 furnitureRect(2043,1330,206,90)
 for(const y of [1285,1435]){
  ctx.drawImage(sandbagSprite(72,28,y),2230,y);furnitureRect(2230,y,72,28)
 }
 // A transparent prepainted flood layer avoids per-frame noise and texture generation.
 washArt=document.createElement('canvas');washArt.width=1120;washArt.height=580
 const old=ctx;ctx=washArt.getContext('2d')
 for(let i=0;i<740;i++){
  const x=rand(1040),y=60+rand(430)
  if(y<115&&x>300||x>740&&y<330||x<310&&y>315)continue
  oval(x,y,20+rand(66),9+rand(19),i%3?'#60432c55':'#89644966',0,ctx)
  box(x-11,y,23,2,'#d2c39162')
 }
 ctx=old
}

function inWash(q){
 const x=q.x-sunX-960,y=q.y-sunY-830
 return x>=0&&x<1080&&y>=50&&y<510&&!(y<115&&x>300||x>740&&y<330||x<310&&y>315)
}
