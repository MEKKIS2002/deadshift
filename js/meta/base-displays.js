// The walls and furniture footprints stay in paintBase. This transparent pass
// changes with the save, without rebuilding the safehouse's collision raster.
let displayLayer=null,displayDirty=true
function drawFacilityDisplays(){
 if(!displayLayer){
  displayLayer=document.createElement('canvas')
  displayLayer.width=960;displayLayer.height=730
 }
 if(displayDirty){
  const old=ctx,g=displayLayer.getContext('2d')
  g.clearRect(0,0,960,730);g.save();g.translate(-250,-390);g.imageSmoothingEnabled=false
  try{
   ctx=g;displayDirty=false
   const s=stores()
   paintGunRack(s);paintSupplyShelves(s);paintGaragePower(s);paintRecoveryRooms(s)
  }finally{ctx=old;g.restore()}
 }
 c.drawImage(displayLayer,BX+250,BY+390)
}
function rackBeam(x,y,w,tone){
 box(x,y,w,5,'#0a1017');box(x+1,y,w-2,3,tone);box(x+2,y,w-4,1,'#ffffff42')
 for(const u of [x+2,x+w-4])box(u,y+1,2,2,'#2c3638')
}
function rackLamp(x,y,w,lit){
 box(x-2,y-2,w+4,7,'#111c21');box(x,y,w,3,lit?'#dcf6e9':'#9c8a65')
 if(lit)glow(x+w/2,y+4,42,'#a7fff432')
}
function displayGun(n,mods,fit=fixedFitting(n)){
 if(!mods?.length)return gunCaseSprite(n,fit)
 const key=portraitKey(n,mods,fit)
 if(!gunCaseSprites.has(key))benchIcon(n,mods,fit)
 return gunCaseSprites.get(key)
}
function shelfText(n,x,y,width,col){
 const sp=textSprite(String(n),9,col),w=Math.min(width,sp.c.width)
 ctx.drawImage(sp.c,Math.round(x-w/2),y-8,w,9)
}
function paintGunRack(s){
 const beam=['#8d6540','#718280','#b28b4e'][s.grid]
 pixPanel(282,445,232,70,'#333e42',{mat:'metal',cut:3})
 for(let u=286;u<512;u+=4)for(let v=451;v<510;v+=4)box(u,v,2,2,'#1b242a')
 for(let i=0;i<8;i++){
  const x=286+(i%4)*56,y=451+Math.floor(i/4)*29,n=s.stock[i]
  if(i>=rackSize()){
   pixPanel(x,y,55,27,'#4b5353',{mat:'metal',shadow:false})
   for(let j=0;j<4;j++)box(x+6,y+6+j*3,22,2,'#21292a')
   box(x+35,y+6,15,15,'#202724');label('L'+(i<6?1:2),x+42,y+17,9,'#e2b15f','center')
   continue
  }
  box(x+1,y,53,17,s.grid?'#64726e':'#4c544e')
  for(let v=2;v<17;v+=4)for(let u=3;u<53;u+=4)box(x+u,y+v,1,2,'#253136')
  box(x+1,y+17,53,9,'#142022')
  for(const u of [x+11,x+40]){
   box(u,y+12,3,8,'#131b20');box(u,y+13,2,5,'#9d8864')
  }
  if(n!=null){
   const spr=displayGun(n,s.mods[n],fittingSpec(s.stockFits[i]))
   if(spr){
    const scale=Math.min(52/spr.width,17/spr.height,sidearm(n)?.82:1.2)
    const w=Math.round(spr.width*scale),h=Math.round(spr.height*scale)
    const left=x+Math.floor((54-w)/2),top=y+Math.floor((17-h)/2)
    ctx.drawImage(spr,left,top,w,h)
    box(x+4,y+22,5,2,rarity(n).color)
    shelfText(guns[n][0].toUpperCase(),x+31,y+25,43,'#d7dace')
   }else rot(x+16,y+10,0,()=>heldGunArt(n,gunLength(n),'#bd995a',fittingSpec(s.stockFits[i])))
  }else{
   box(x+4,y+22,5,2,'#67726e')
   label('0'+(i+1),x+27,y+25,7,'#85928f','center')
  }
 }
 for(let k=0;k<5;k++){
  const x=283+k*56
  box(x,449,3,61,'#111c20');box(x,449,1,61,'#758387')
 }
 for(let y of [445,477,509])rackBeam(283,y,230,beam)
 for(let k=0;k<4;k++)rackLamp(297+k*56,445,32,s.grid>0)
 box(356,511,84,12,'#0e171c');box(357,512,2,9,'#e2ac54')
 label('RESERVE  '+s.stock.length+' / '+rackSize(),398,520,9,'#ecd296','center')
}
function paintSupplyShelves(s){
 const beam=s.grid?'#9c7544':'#775437'
 pixPanel(282,779,130,112,'#313e40',{mat:'metal',cut:3})
 for(let y of [783,810,837,862]){
  box(286,y,122,23,'#172022')
  for(let j=0;j<5;j++)box(287,y+j*5,120,3,'#253033')
 }
 for(let i=0;i<4;i++){
  const x=287+i%2*61,y=784+Math.floor(i/2)*27,num=s.supplies[i]
  box(x+58,y,2,22,'#485457')
  if(s.supplies[firstMedicine+i]){
   const ids=[i,i+4,firstMedicine+i].filter(id=>s.supplies[id])
   const width=Math.floor(58/ids.length)
   ids.forEach((id,j)=>{
    const left=x+j*width
    ctx.drawImage(utilitySprite(id),left,y,Math.min(width,27),Math.min(21,Math.round(width*.8)))
    shelfText(s.supplies[id],left+width-6,y+20,11,items[id][3],'center')
   })
   continue
  }
  if(s.supplies[i+4]){
   for(const id of [i,i+4]){
    const left=x+(id===i?0:29)
    if(s.supplies[id])ctx.drawImage(utilitySprite(id),left,y,24,19)
    shelfText(s.supplies[id],left+23,y+20,11,items[id][3],'center')
   }
   continue
  }
  for(let j=0;j<Math.min(3,num);j++){
   const u=x-4+j*13
   box(u+6,y+17,15,3,'#080e13')
   ctx.drawImage(productArt(i),u,y,26,21)
  }
  box(x+42,y+6,15,11,'#0c1518')
  shelfText(num,x+49,y+15,14,num?items[i][3]:'#596660','center')
 }
 if(s.materials.slice(3).some(Boolean)){
  for(const [j,n] of s.materials.entries())if(n)ctx.drawImage(componentSprite(j),284+j%6*20,833+Math.floor(j/6)*14,18,14)
 }else for(const [j,n] of s.materials.slice(0,3).entries()){
  const x=286+j*41
  if(n)ctx.drawImage(componentSprite(j),x,837,27,21)
  box(x+25,842,14,11,'#0c1518')
  shelfText(n,x+32,851,13,n?components[j].color:'#627375','center')
 }
 for(const [i,slot] of armorSlots.entries()){
  const x=287+i*30,tier=s.armor[slot]
  if(tier)ctx.drawImage(gearIcon(s.gear[slot]||armorPiece(slot,tier-1)),x,863,29,23)
  else{box(x+5,874,19,2,'#435052');box(x+13,870,3,6,'#69716b')}
 }
 for(let y of [779,806,833,858,886])rackBeam(282,y,130,beam)
 for(let x of [282,407]){
  box(x,779,5,112,'#15232a');box(x+1,779,3,112,'#617071')
  for(let y=782;y<890;y+=7)box(x+2,y,1,3,'#25323b')
 }
 for(let x of [291,358])rackLamp(x,779,41,s.grid>0)
 box(319,769,56,12,'#0e171c');label('SUPPLIES',347,778,9,'#f3d79e','center')
}
function paintGaragePower(s){
 if(!s.grid)return
 // Bench vise, cutting mat and solder station.
 pixPanel(527,457,35,25,'#275652',{mat:'metal',shadow:false})
 for(let i=0;i<7;i++)box(529+4*i,460,1,18,'#98bda444')
 for(let i=0;i<5;i++)box(529,460+4*i,29,1,'#98bda444')
 box(535,463,4,15,'#101b22');box(536,462,2,10,'#b8c1b9');box(535,472,4,7,'#bf6537')
 pixPanel(565,458,21,21,'#342f2c',{mat:'metal'})
 box(567,460,17,6,'#122426');label('24V',575,466,7,'#64fcc2','center')
 for(let u of [570,581])dot(u,473,3,'#86938b')
 rackLamp(532,453,48,true)
 // Power distribution panel and conduit on the garage wall.
 for(let u of [534,540,577,583]){box(u,876,4,25,'#13191b');box(u+1,876,1,25,'#856943')}
 pixPanel(522,878,70,18,'#505e61',{mat:'metal'})
 for(let j=0;j<2;j++){
  const x=526+j*31,on=s.grid>j
  box(x,880,28,13,'#152227');box(x+3,883,5,6,on?'#82eaba':'#874d36')
  label('0'+(j+1),x+18,890,9,on?'#cbe6cd':'#8d8b7f','center')
 }
 glow(533,886,24,'#77f9ad44')
 if(s.grid<2)return
 pixPanel(590,456,28,26,'#3b5257',{mat:'metal',cut:2})
 box(593,459,22,14,'#102220')
 for(let u=0;u<18;u++)box(595+u,465+Math.round(Math.sin(u*.8)*3),1,2,'#72e8ce')
 box(594,476,19,2,'#97aaa7');glow(602,467,29,'#70ffdc39')
 for(let j=0;j<2;j++){
  const x=595+j*26
  pixPanel(x,871,24,24,'#38434a',{mat:'metal'})
  for(let k=0;k<4;k++)box(x+4,876+k*4,16,2,'#1a2228')
  box(x+4,872,6,2,'#eba444')
 }
 glow(564,886,24,'#77f9ad44')
}
function paintRecoveryRooms(s){
 if(s.clinic){
  pixPanel(1039,954,32,67,'#568581',{mat:'fabric'})
  pixPanel(1041,956,28,15,'#c6d1c6',{mat:'fabric',cut:3})
  for(let v of [976,980,1008,1012])box(1040,v,30,2,'#a0c3b1')
  box(1052,988,6,16,'#e3ede4');box(1047,993,16,6,'#e3ede4')
  rackLamp(1038,946,32,true)
  // Wall-mounted oxygen cylinder, pressure dial and hose.
  box(1154,927,5,53,'#192327');box(1155,927,2,51,'#a9b4ae')
  pixPanel(1142,941,14,35,'#537e78',{mat:'metal',cut:3})
  for(let y of [945,967])box(1142,y,14,3,'#a9b6a3')
  box(1147,934,4,8,'#99835b');dot(1149,933,5,'#172426');dot(1149,933,3,'#b8d2c5');box(1149,931,1,3,'#a25240')
  box(1139,936,8,2,'#1d2d2a');box(1138,937,2,29,'#263536');box(1138,965,5,2,'#1d2d2a')
  if(s.clinic===2){
   pixPanel(1120,990,38,32,'#536669',{mat:'metal',cut:3})
   box(1123,993,32,18,'#0c2020')
   for(let i=0;i<28;i++)box(1125+i,1002+([0,-2,2,-7,6,2,0][i%16]||0),1,2,'#8af3b6')
   for(let i=0;i<5;i++)box(1125+6*i,1015,4,3,i?'#a5b6ab':'#e4985b')
   glow(1138,1001,38,'#6cf8bd42')
  }
 }
 if(s.patch)ctx.drawImage(componentSprite(2),1039,922,31,24)
 if(!s.bunk)return
 pixPanel(685,973,90,44,'#51413a',{mat:'wood',cut:3})
 pixPanel(689,975,82,39,'#b4b6a6',{mat:'fabric'})
 const blue=s.bunk===2
 pixPanel(712,975,60,39,blue?'#385368':'#6b5645',{mat:'fabric'})
 for(let i=0;i<5;i++)box(717+i*11,977,1,35,'#0e1a203d')
 for(let i=0;i<3;i++)box(714,981+i*13,56,1,'#f4e8ce38')
 for(let y of [977,995])pixPanel(690,y,19,16,'#cec8b4',{mat:'fabric',cut:3})
 if(blue){
  for(let i=0;i<3;i++){
   box(716+i*12,977,10,35,'#43647b')
   for(let k=0;k<3;k++)box(716+i*12,984+k*9,9,1,'#49657b')
  }
  box(753,976,5,37,'#bf9459');box(760,976,2,37,'#d1ad76')
  pixPanel(685,1031,27,24,'#604636',{mat:'wood'})
  dot(699,1041,9,'#201c18');dot(699,1040,7,'#fcc785');dot(699,1040,4,'#ffedba')
  glow(699,1040,74,'#ffae4666')
 }
}
