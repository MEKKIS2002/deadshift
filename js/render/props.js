function productArt(i){
 if(vendArt[i])return vendArt[i]
 const img=document.createElement('canvas');img.width=40;img.height=32
 let g=img.getContext('2d'),ink='#0c1017',steel='#84949d',light='#e1e0ce',red='#bd4935',gold='#e0ab51',olive='#76784c'
 function b(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
 function slab(x,y,w,h,col){
 b(x-1,y,w+2,h,ink);b(x,y-1,w,h+2,ink);b(x,y,w,h,col)
 b(x,y,w,1,'#ffffff62');b(x,y,1,h,'#ffffff33');b(x+w-3,y,3,h,'#080e1845');b(x,y+h-3,w,3,'#080b1644')
 }
 function strap(x,y,w,h){slab(x,y,w,h,'#393d3d');b(x+1,y+1,w-2,2,steel)}
 if(i===0){
 slab(15,5,10,8,steel);slab(12,12,16,15,olive);slab(10,14,20,11,olive)
 for(let x=14;x<30;x+=5)b(x,14,1,11,'#343a27')
 for(let y of [17,21])b(10,y,20,1,'#353927')
 b(13,11,14,2,gold);slab(18,4,11,3,steel);b(28,6,2,5,steel);b(30,10,2,9,steel)
 b(10,4,6,6,light);b(11,5,4,4,ink)
 }else if(i===1||i===2){
 if(i===1){slab(15,4,10,5,steel);b(22,3,7,2,light);b(27,4,2,10,steel)}
 slab(13,8,14,20,i===1?'#a0a7a1':'#264f55');b(14,7,12,2,light);b(14,27,12,1,steel)
 b(13,12,14,11,i===1?'#394958':'#142b36')
 if(i===1){b(13,11,14,2,'#76c6dc');b(15,16,10,2,light);b(16,20,7,1,steel)}
 else for(let k=0;k<13;k++)b(21-Math.floor(k*.55)+(k>5?2:0),11+k,4,1,'#c3ed54')
 b(15,9,2,18,'#ffffff40')
 }else if(i===3){
 slab(8,13,24,13,'#784332');for(let x of [6,14,23,30])strap(x,12,4,15)
 slab(14,6,13,9,'#534e48');b(16,8,9,5,ink);for(let x of [17,20,23])b(x,9,2,3,'#ff6735')
 b(9,7,5,2,red);b(8,8,2,5,red);b(27,9,4,2,gold);b(30,10,2,3,gold)
 }else if(i===4){
 slab(14,6,12,6,steel);b(16,8,8,3,ink);slab(6,10,28,17,red);b(6,17,28,2,'#622c2a')
 for(let x of [9,28])strap(x,14,3,8)
 b(18,13,4,11,light);b(14,17,12,3,light)
 }else if(i===5||i===10){
 slab(6,13,28,14,'#616746')
 for(let x=9;x<33;x+=5){b(x+1,6,2,5,'#c78243');slab(x,10,4,11,gold)}
 slab(5,16,30,11,i===5?olive:'#3a6978');b(10,20,11,2,light);b(10,23,7,1,light)
 strap(26,17,5,8);if(i===10){b(17,18,3,7,gold);b(15,20,7,3,gold)}
 }else if(i===6){
 for(let x of [9,24])slab(x,4,7,11,'#565e5a')
 slab(8,11,24,16,'#555e5c');slab(11,9,18,17,'#373f42')
 for(let y of [13,17,21])for(let x=12;x<29;x+=6)b(x,y,5,2,'#717a72')
 b(15,9,10,3,ink);b(17,10,6,1,light)
 }else if(i===7){
 for(let [x,y] of [[6,4],[16,8]]){
 slab(x,y,12,17,'#80593e');slab(x+1,y+13,19,6,'#926544');b(x,y+18,21,3,'#232326')
 for(let k=3;k<=12;k+=3)b(x+6,y+k,6,1,'#c2ac81')
 for(let k=1;k<20;k+=4)b(x+k,y+21,3,1,ink)
 }
 }else if(i===8){
 for(let x of [6,22]){
 for(let k=0;k<4;k++)slab(x+k*3,5+Math.abs(k-1),2,12,'#b38a59')
 slab(x,14,12,10,'#94673f');slab(x===6?17:19,12,4,8,'#926949');strap(x,22,12,5);b(x+3,17,7,3,'#563d2e')
 }
 }else if(i===9){
 slab(9,8,22,19,'#625b44');strap(8,6,24,5);b(13,14,14,10,'#252d29')
 for(let j=0;j<4;j++){b(15+j*3,16,2,5,gold);b(15+j*3,21,2,1,light)}
 b(26,7,5,2,'#abd980')
 }else if(i===11){
 slab(9,7,22,17,red);slab(12,19,16,8,red);b(16,6,8,14,ink);b(14,6,12,10,ink)
 for(let x of [9,24])slab(x,5,7,8,light)
 b(12,23,15,2,'#ea7554')
 }else if(i===13){slab(11,7,18,6,'#778470');slab(7,11,26,11,'#667764');slab(6,18,28,4,'#3b4744');slab(10,22,6,4,'#4e5a50');slab(25,22,5,4,'#4e5a50');b(13,12,11,2,'#96a38e')}else{
 slab(8,6,24,19,'#7f704e');for(let x of [6,21]){slab(x,12,13,15,'#96805a');slab(x,11,13,7,'#ad9362');strap(x+4,16,5,9)}
 }
 return vendArt[i]=img
}
function vending(q,t){
 let shop=q.type==='shop',trim=shop?'#823a32':'#34594e',col=shop?'#ffae71':'#93efbe'
 glow(0,0,68,col+'29');box(-24,-32,51,71,'#070a12ac')
 box(-24,-34,48,69,'#080f19');box(-23,-33,46,65,trim);box(-21,-32,42,63,'#283237')
 box(-21,-32,42,2,'#97a29e');box(-20,-29,40,11,'#10171b')
 label(shop?'SUPPLY':'GEAR',0,-20,10,col,'center','Impact')
 box(-20,-17,30,36,'#070d13');box(-19,-16,28,33,'#23323b')
 let ids=vendSlots(q),n=ids.length/3
 ids.forEach((id,k)=>{
 let x=-19+(k%n)*28/n,y=-15+Math.floor(k/n)*11
 if(q.stock?.[id])ctx.drawImage(productArt(id),x,y,28/n,9)
 box(x,y+9,28/n,2,'#0b151a');box(x,y+9,28/n,1,'#7e8786')
 })
 box(-18,-16,3,32,'#cfedff21');box(-19,-16,28,1,col)
 box(11,-17,9,36,'#10171a');box(12,-15,7,7,'#375349');box(13,-14,5,2,col)
 for(let j=0;j<4;j++)for(let i=0;i<3;i++)box(12+i*3,-5+j*3,2,2,'#828788')
 box(12,10,7,2,Math.sin(t*3)>0?col:trim)
 box(-19,21,29,9,'#0a1016');box(-18,21,27,2,'#748083');box(-17,24,25,2,'#252f34')
 for(let j=0;j<4;j++)box(12,21+j*2,8,1,'#060d14')
 for(let j=0;j<13;j++)box(j%2?20:-23,30-(j*17)%60,2,1+j%3,j%3?'#20191289':'#cabba766')
 glow(0,-23,35,col+'5b')
}



















// Cache the illumination from each corridor in room coordinates.
function entryLight(room){
 if(room.door===null)return null
 const door=room.door??=doors.find(g=>!g.outer&&(g.v?g.y>room.y&&g.y<room.y+room.h&&Math.min(Math.abs(g.x-room.x),Math.abs(g.x-room.x-room.w))<10:g.x>room.x&&g.x<room.x+room.w&&Math.min(Math.abs(g.y-room.y),Math.abs(g.y-room.y-room.h))<10))
 if(!door){room.door=null;return null}
 return spillSource(room,door)
}
function glazing(room){
 return room.panes??=doors.filter(g=>g.window&&
 (g.v?g.y>room.y&&g.y<room.y+room.h&&Math.min(Math.abs(g.x-room.x),Math.abs(g.x-room.x-room.w))<10:
 g.x>room.x&&g.x<room.x+room.w&&Math.min(Math.abs(g.y-room.y),Math.abs(g.y-room.y-room.h))<10))
}
