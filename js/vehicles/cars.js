function car(x,y,v,color,ambulance=false){
 let q={x,y,ox:x,oy:y,v,ambulance,color,model:ambulance?2:cars.length%4,rx:v?23:51,ry:v?51:23}
 cars.push(q)
}
// Cars are painted into a per-car sprite that is only repainted when the car's
// look changes (damage, burning, trunk opening). Live glows are drawn on top.
function motorArt(q){
 let fresh=q.wreck&&time-q.burn<1.8
 if(fresh)return motorPaint(q)
 let key=(q.wreck?1:0)+'|'+(q.hp<640?1:0)+'|'+(q.looted?Math.round(lidTravel(time-q.openedAt,.5)*20):-1)+'|'+q.color+'|'+q.model
 if(q.artKey!==key){
 if(!q.art){q.art=document.createElement('canvas');q.art.width=136;q.art.height=76}
 let g=q.art.getContext('2d'),old=ctx;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,136,76);g.translate(68,36)
 ctx=g;motorPaint(q,true);ctx=old;q.artKey=key
 }
 c.drawImage(q.art,-68,-36)
 if(!q.wreck&&q.hp<355){glow(34,1,21,'#ff5e24b0');dot(34,1,2,'#ffcd83')}
}
function motorPaint(q,baking){
 let {model:k,color}=q,burn=q.wreck,paint=burn?'#3a3534':color
 oval(2,4,61,29,'#03071092',0,ctx)
 for(let s of [-1,1])for(let x of [-33,30]){
 box(x-10,s*23-4,20,8,'#0a1014');box(x-8,s*23-2,16,4,'#24282c')
 }
 poly([[-54,-15],[-47,-23],[41,-23],[52,-17],[54,14],[44,23],[-45,23],[-54,15]],paint,'#0b1018',2)
 for(let s of [-1,1]){
 box(-43,s*20-1,84,2,s<0?'#fff5db61':'#20151c88')
 box(20,s*24-3,7,6,paint);box(23,s*24-2,3,4,'#111d27')
 box(-51,s*14-5,5,10,burn?'#372522':'#bf4033');box(47,s*13-5,5,10,burn?'#282429':'#cdc2a3')
 box(27,s*13,17,1,'#26242c99');box(-44,s*16,8,1,'#efe0c969')
 }
 box(-53,-8,3,16,'#59626a');box(-54,-5,3,10,burn?'#161719':'#c7bb94')
 box(49,-7,4,14,'#14171d')
 let rear=k===2?-39:-31
 poly([[rear,-14],[rear+7,-20],[19,-19],[29,-13],[29,13],[19,19],[rear+7,20],[rear,14]],'#101b25','#181f27',2)
 if(!burn){
 poly([[10,-16],[19,-17],[27,-12],[27,12],[19,17],[10,16]],'#304657')
 poly([[12,-15],[16,-16],[25,9],[25,14],[22,14]],'#8faeb75c')
 // Windshield gasket, paired wipers and a narrow reflected strip of sky.
 poly([[18,-16],[20,-15],[26,1],[26,5]],'#b8d8e33b')
 box(26,-11,2,22,'#101821')
 for(let side of [-1,1]){
  const y=side*6
  box(24,y-4,1,9,'#141e26');box(25,y+2,2,1,'#141e26')
  // Stamped hood ridges, side glass, door gaps and split lamp lenses.
  box(29,side*11,14,1,'#fff2d43d')
  box(43,side*10,2,1,'#141b225c')
  box(-17,side*17-1,11,2,'#364755')
  box(-4,side*17-1,18,2,'#415565')
  box(-5,side*21-1,1,3,'#13192280')
  box(48,side*13-3,2,6,'#fff6ce')
  box(47,side*17-1,4,2,'#cc843e')
  box(-50,side*14-3,2,6,'#ef6044')
  box(-49,side*11,3,2,'#dca775')
 }
 box(45,-10,1,21,'#131b226b')
 box(46,-9,1,19,'#ffefd83d')
 box(-45,-13,1,27,'#12192266')
 for(let y=-5;y<=5;y+=2)box(50,y,3,1,'#444d53')
 box(49,-1,2,3,'#adb5b6')
 box(rear+3,-14,10,28,'#2c3e49')
 for(let i=-12;i<=12;i+=4)box(rear+3,i,9,1,'#5b78875e')
 }
 let w=k===2?41:30
 box(10-w,-15,w,30,paint);box(11-w,-14,w-2,2,'#ffeed449');box(11-w,12,w-2,3,'#1a162638')
 if(k===1){box(-13,-10,17,21,'#131e29');box(-12,-9,15,18,'#2c3740')}
 if(k===2)for(let s of [-1,1])box(-30,12*s,41,2,'#14191c')
 if(color==='#bb903f'&&!burn){box(-11,-10,9,20,'#101518');box(-10,-8,7,16,'#d7b659')}
 for(let s of [-1,1])for(let a of [-17,7])box(a,s*19,6,1,'#a6b4ba')
 for(let j=0;j<44;j++)box((j*73+q.ox)%86-43,(j*17+q.oy)%36-18,2,1,'#12171f48')
 if(k===3||q.hp<640)for(let j=0;j<7;j++)rot(17,-6,j*.9,()=>box(0,0,5+j%3,1,'#acbac594'))
 if(q.ambulance&&!burn){
  box(-44,-19,55,38,'#454d50');box(-43,-18,53,36,'#ced2c7')
  for(const side of [-1,1]){
   box(-43,side*15-2,53,4,'#a5382c')
   box(6,side*10-5,5,10,'#132431');box(7,side*10-4,3,8,'#459abd')
  }
  box(-23,-10,7,20,'#b43c2d');box(-30,-3,21,7,'#b43c2d')
  for(let y=-8;y<=8;y+=4)box(-40,y,6,2,'#697478')
 }
 if(q.looted&&!burn){
 const lift=lidTravel(time-q.openedAt,.5)
 let l=14*lift
 box(-50,-16,l,32,'#101319');box(-48,-13,l*.7,26,'#27262c')
 box(-50+l,-18,15-l*.66,36,paint);box(-50+l,-17,2,34,'#eadac381')
 for(let s of [-1,1]){
  box(-49,14*s,l,2,'#777577')
  box(-49,12*s,l*.8,1,'#aeb7b9')
  box(-51+l,15*s,3,3,'#323a41')
 }
 if(l>8){
  box(-49,-8,6,15,'#161e26');box(-48,-7,4,13,'#692f25')
  box(-48,-5,4,2,'#d8bca0');box(-48,3,4,2,'#d8bca0')
  box(-49,-1,2,4,'#86878a')
 }
 }
 if(burn&&time-q.burn<1.8){let t=1-(time-q.burn)/1.8;glow(0,0,80*t,'#ff7033aa');glow(23,0,32*t,'#ffa429bb')}
 if(burn)for(let j=0;j<42;j++)oval((j*73)%88-44,(j*17)%37-18,4+j%5,3+j%3,'#17161696',j,ctx)
 else if(q.hp<355&&!baking){glow(34,1,21,'#ff5e24b0');dot(34,1,2,'#ffcd83')}
}
function transitRoof(col){
 box(-118,-40,236,80,'#0d1621');box(-116,-38,232,76,col)
 for(let s of [-1,1]){
 for(let x=-108;x<94;x+=19){
 box(x,s*34-4,16,8,'#121f2c');box(x,s*34-4,12,2,'#728f9b')
 }
 box(-110,s*29,213,2,'#cfbfa3');box(-117,s*30-4,4,8,'#cb5032');box(112,s*30-4,4,8,'#efd38f')
 }
 box(-109,-28,212,56,'#606d73')
 for(let i=-106;i<98;i+=7){box(i,-26,2,52,'#3139426e');box(i+2,-26,1,52,'#b0b2a459')}
 for(let x of [-80,35]){
 box(x,-22,49,48,'#172531');box(x,-23,46,44,'#859095');box(x+3,-20,40,38,'#33414a')
 for(let s of [-1,1]){
 dot(x+23,s*10,9,'#151b21')
 for(let j=0;j<5;j++)rot(x+23,s*10,j*1.257,()=>box(1,-2,7,4,'#697879'))
 }
 for(let j=0;j<9;j++)box(x+4+j*4,-19,1,38,'#19222b88')
 }
 box(-20,-14,36,29,'#27313b');box(-18,-13,31,23,'#80959c');box(-14,-9,23,15,'#263741')
 box(100,-26,12,52,'#152436');box(102,-24,3,48,'#50687a');box(108,-23,1,43,'#8797a3')
}
const movers=[]















