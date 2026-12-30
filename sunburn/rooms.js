// Paint small set pieces into the existing floor, with no extra collision layer.
function sunFurnish(trim,lootAt){
 const ink='#28242b',paper='#ecd9af',red='#aa4437',brass='#cf9951',blue='#508990',steel='#909a94'
 const at=(x,y,fn)=>rot(x,y,0,fn)
 function rug(x,y,w,h,tone){
  box(x,y,w,h,tone)
  for(let d of [2,5]){
   box(x+d,y+d,w-2*d,1,paper);box(x+d,y+h-d,w-2*d,1,paper)
   box(x+d,y+d,1,h-2*d,paper);box(x+w-d,y+d,1,h-2*d,paper)
  }
  for(let u=10;u<w-8;u+=10)for(let v=10;v<h-8;v+=10)rot(x+u,y+v,.785,()=>box(-2,-2,4,4,'#ffdfa066'))
 }
 function note(x,y,a=.2){
  rot(x,y,a,()=>{box(-5,-6,12,15,ink);box(-6,-8,12,15,paper);box(-5,-6,8,2,red)
   for(let i=0;i<4;i++)box(-4,i*2-2,i===3?4:8,1,'#78685d')})
 }
 function tv(x,y){
  trim(x,y,23,37,'#635046');trim(x+3,y+3,17,30,ink)
  box(x+15,y+6,4,23,'#78b5c5');box(x+16,y+9,2,9,'#d6ebe2')
  for(let i=0;i<6;i++)box(x+6,y+7+i*4,5,2,'#13191d')
  box(x+15,y+30,2,2,'#ff7050')
 }
 function plant(x,y){
  dot(x,y,12,ink);dot(x,y-1,10,'#ad583a')
  for(let j=0;j<9;j++)rot(x,y,j*2.4,()=>{box(0,-3,12,6,'#334430');box(4,-2,11,3,j%2?'#8aab56':'#648346');box(9,-1,5,1,'#b6bd68')})
 }
 function lamp(x,y){
  dot(x-2,y+2,9,ink);dot(x,y,8,brass);dot(x,y,6,paper);dot(x,y,3,'#ffb851')
 }
 for(let i=0;i<7;i++){
  const north=i<4,x=north?-942+148*i:-294,y=north?88:414+148*(i-4)
  const tone=[blue,red,'#865441','#777b44','#466e89','#894955','#4d7860'][i]
  at(x,y,()=>{
   const u=north?98:148,v=north?14:78
   // Quilts, pillow piping, folded covers and valances.
   for(const top of north&&i?[v,76]:[v]){
    const h=north?31:57
    for(let j=0;j<4;j++){box(u+5+j*5,top+5,2,h-10,'#fff2cc4d');box(u+7+j*5,top+5,1,h-10,'#37211d54')}
    box(u+6,top+4,5,h-8,tone);box(u+6,top+6,1,h-12,paper)
    box(u+25,top+7,2,h-14,'#fff5db')
   }
   rot(north?68:196,north?11:50,north?0:pi/2,()=>{
    box(-29,-3,58,4,ink)
    for(const a of [-27,12])for(let j=0;j<5;j++){box(a+j*3,0,3,12+j%2*4,tone);box(a+j*3,0,1,12,'#ffd6a085')}
   })
   const bx=north?10:100,by=north?14:86
   trim(bx,by,26,42,'#734939');lamp(bx+13,by+11)
   if(i%2)note(bx+13,by+30)
   else{trim(bx+4,by+24,18,12,ink);box(bx+6,by+27,13,4,'#cc6044')}
   if(north)rug(44,22,45,67,tone)
   else rug(58,14,90,36,tone)
   if(north){if(i!==1){tv(10,59);furnitureRect(x+10,y+59,23,37)}}
   else{tv(114,13);furnitureRect(x+114,y+13,23,37)}
   if(i===1||i===5)for(let j=0;j<12;j++)box(u+5+j%5*4,v+6+j*3%20,5,3,'#69201ca6')
   if(i===0||i===3)plant(52,24)
   if(i===4||i===6)note(85,31,-.32)
  })
 }
 // Reception desk, key hooks, switchboard and guest register.
 rug(-897,704,121,50,'#864734')
 trim(-861,766,137,26,'#845636')
 trim(-853,769,32,18,ink)
 for(let i=0;i<12;i++)box(-844+i%4*4,772+Math.floor(i/4)*4,3,3,steel)
 box(-851,771,6,13,red);note(-791,780,-.1);note(-778,780,.1);lamp(-741,779)
 trim(-899,632,78,26,'#734936')
 for(let i=0;i<7;i++){const x=-893+i*10;box(x,636,6,5,paper);box(x+2,642,2,8,brass);dot(x+3,651,3,ink)}
 plant(-921,831);plant(-728,641)
 for(let i=0;i<3;i++){
  const x=-338,y=106+i*38
  trim(x,y,34,34,'#d5cdb7');dot(x+15,y+17,13,steel);dot(x+15,y+17,10,ink)
  dot(x+16,y+16,7,'#4a737c');box(x+11,y+11,7,2,paper);box(x+28,y+5,3,5,red)
 }
 for(let i=0;i<2;i++){const x=-912+i*104;note(x+14,914);dot(x+40,918,6,paper);dot(x+40,918,4,ink)}
 // Grill prep, chopping board, dish rack and pans.
 trim(784,378,89,30,steel);trim(790,381,39,23,'#b98952')
 for(let j=0;j<5;j++){dot(798+j*5,389+j%2*7,4,j%2?red:'#729146')}
 box(816,396,21,4,paper);box(835,396,9,4,ink)
 for(const x of [849,864]){dot(x,389,7,ink);dot(x,388,5,x===849?red:brass)}
 for(let i=0;i<6;i++)box(765+i*4,325,2,18,paper)
 for(let i=0;i<3;i++){trim(690,326+i*22,20,18,'#774f3a');box(693,331+i*22,14,3,brass)}
 for(const x of [1809,1822,1835]){box(x,362,9,24,ink);box(x+1,364,7,14,x===1822?red:brass);box(x+2,366,5,4,paper)}
 for(let i=0;i<5;i++)trim(1056+i*23,404,22,24,'#526866')
}

// Shuffle belongings between rooms once per raid. Repaint only the bed patch.
function dressSunRooms(){
 const themes=['map','case','shirt','case','map','shirt','case']
 for(let i=6;i>0;i--){const j=Math.floor(rnd(i+1));[themes[i],themes[j]]=[themes[j],themes[i]]}
 const old=ctx
 ctx=floor.getContext('2d');ctx.save();ctx.setTransform(1,0,0,1,OX,OY)
 for(const b of sunRooms){
  if(!/^Motel 0/.test(b.name))continue
  const i=Number(b.name.slice(-1))-1,x=b.x+(i<4?99:150),y=b.y+(i<4?16:89)
  if(!b.bedding)b.bedding=ctx.getImageData(x+OX,y+OY,28,25)
  else ctx.putImageData(b.bedding,x+OX,y+OY)
  const item=b.bag??={x:x+14,y:y+12,w:28,h:24,name:'Luggage'}
  if(!furnitureLoot.includes(item))furnitureLoot.push(item)
  item.looted=themes[i]!=='case'
  if(item.looted){furnitureLoot.splice(furnitureLoot.indexOf(item),1)}
  if(themes[i]==='case'){
   box(x,y+3,27,21,'#211e20');box(x+2,y+5,23,17,'#95542e')
   for(const d of [5,19]){box(x+d,y+4,3,19,'#47362b');box(x+d,y+13,4,4,'#e5b454')}
   box(x+9,y,9,4,'#342521')
  }else if(themes[i]==='map'){
   box(x+4,y+2,21,20,'#dfce9e');box(x+11,y+2,1,20,'#ad9272');box(x+18,y+2,1,20,'#ad9272')
   stroke(x+5,y+18,x+22,y+6,2,'#ac4933',ctx);box(x+6,y+5,5,5,'#678f76')
  }else{box(x+3,y+4,23,8,'#38475b');box(x+7,y+4,15,18,'#445b76');box(x+11,y+4,7,3,'#232e40')}
 }
 ctx.restore();ctx=old
}
