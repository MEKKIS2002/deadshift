function infectedArt(r){
 if(r.art)return r.art
 let key=r.artKey??(r.screamer?1002:r.heavy?1001:r.job>=0?r.job*4+(r.hat%2)*2+(r.style%2):64+outfits.indexOf(r.shirt)*2+(r.style%2))
 if(!r.artKey&&!r.heavy&&!r.screamer&&r.job>=14)key='local-'+r.job+'-'+r.hat
 if(!r.artKey&&!r.heavy&&!r.screamer)key=key+':'+(r.decay||0)+':'+(r.cut||0)
 if(outfitSheets.has(key))return r.art=outfitSheets.get(key)
 let seed=(r.phase*1e7)|0
 function noise(){seed=(Math.imul(1664525,seed)+1013904223)|0;return (seed>>>0)/4294967296}
 let g
 function sprite(w,h,paint){
 let tile=document.createElement('canvas');tile.width=3*w;tile.height=3*h
 // Keep the tiny limb sources on the same side of the GPU boundary as the pose tiles.
 g=tile.getContext('2d',{willReadFrequently:mapName==='westbridge'});g.scale(3,3);g.translate(w/2,h/2)
 paint()
 return tile
 }
 function path(points,col,edge,width=1){
 g.beginPath();for(let i=0;i<points.length;i+=2)g.lineTo(points[i],points[i+1])
 g.closePath();g.fillStyle=col;g.fill()
 if(edge){g.lineWidth=width;g.strokeStyle=edge;g.stroke()}
 }
 function line(x,y,u,v,w,col){
 g.beginPath();g.lineCap='round';g.moveTo(x,y);g.lineTo(u,v);g.lineWidth=w;g.strokeStyle=col;g.stroke()
 }
 function spot(x,y,w,h,col,a=0){
 g.fillStyle=col;g.beginPath();g.ellipse(x,y,w,h,a,0,6.284);g.fill()
 }
 function shade(radius,col){
 let grad=g.createLinearGradient(0,-radius,0,radius)
 grad.addColorStop(0,shadeHex(col,-.46));grad.addColorStop(.28,shadeHex(col,.08));grad.addColorStop(.64,col);grad.addColorStop(1,shadeHex(col,-.52))
 return grad
 }
 function flecks(w,h,n){
 for(let j=0;j<n;j++)spot((noise()-.5)*w,(noise()-.5)*h,.2+noise()*.8,.15+noise()*.4,noise()<.5?'#10131d65':'#f9edcd45',noise()*3)
 }
 function stain(x,y,size){
 for(let j=0;j<21;j++){
 let a=noise()*6.28,d=size*noise()**1.4
 spot(x+d*Math.cos(a),y+.82*d*Math.sin(a),size*(.1+noise()*.37),size*(.07+noise()*.22),['#3b101be6','#651322cc','#952629a3','#33131cc9'][j%4],a)
 }
 line(x-1,y,x+.6,y-.6,.53,'#d5786077')
 }
 let charcoal='#121720',skin=r.skin,coat=r.shirt,pants=r.pants||['#404959','#454443','#434b50','#4b473e','#3e4a59','#333c4c','#595749'][r.style]
 if(r.decay===1)skin='#9a997c'
 if(r.decay>=2)skin=r.decay===3?'#777561':'#888879'
 function part(width,col,fold,damage){
 return sprite(20,12,()=>{
 let w=width/2
 path([-8,-w*.45,-6,-w,-1,-w,4,-w*.76,7,-w*.73,8,0,7,w*.8,2,w*.85,-3,w,-7,w*.84,-8,w*.35],shade(w,col),charcoal,.9)
 line(-6,-w*.44,2,-w*.5,.85,'#fff7d444')
 line(-4,w*.35,6,w*.45,.84,'#11182677')
 if(fold){
 line(-5,w*.64,-1,-w*.38,1.1,'#18182275')
 line(4,-w*.76,5,w*.62,1,'#13182288')
 line(3.5,-w*.7,4.5,w*.26,.65,'#f6e6bd66')
 line(-2,w*.63,1,w*.35,.55,'#d8dac750')
 }
 flecks(13,w*1.36,16)
 if(damage)stain(1,-.5,w*.86)
 })
 }
 let art={
 thigh:part(8,pants,true,false),calf:part(6.7,pants,true,r.style%3===1),
 sleeve:part(6.3,r.cut===2?skin:coat,true,r.style%3!==1),forearm:part(4.6,skin,false,true),
 boot:sprite(12,8,()=>{
 path([-5,-2,-2,-3,3,-2.7,5,-1,5,1,3,2.3,-4,2.7],charcoal,'#090c12',.9)
 line(-4,1.8,3,1.3,.9,'#595047');line(-2,-1,3,-1.4,1.5,'#4b4c50')
 for(let x=-2;x<=0;x++)line(x,-1,x+.5,1,.46,'#92897b')
 }),
 hand:sprite(10,8,()=>{
 spot(-1,0,2.8,2.1,shade(2.3,skin))
 for(let i=-1;i<=2;i++){
  line(0,i-.55,3.8-Math.abs(i-.6)*.8,i*1.3-.55,1.15,'#15182088')
  line(0,i-.55,3.7-Math.abs(i-.6)*.8,i*1.3-.55,.84,i===2?'#7d342a':skin)
 }
 line(-1,0,.8,-2.7,1.1,skin);stain(1,.4,1.6)
 }),
 torso:sprite(30,28,()=>{
 path([-12,-6,-8,-7,-5,-6.8,2,-9,6,-10,9,-8,10,-4,9,4,9,8,6,10,2,9,-5,6.8,-9,7,-12,6],shade(10,coat),charcoal,1.25)
 line(-10,-5,-10,5,2.6,pants)
 line(-8,-6,-8,6,2,'#201c1d')
 line(-8,-1,-8,1,1.5,'#96866e')
 for(let s of [-1,1]){
 line(0,s*6,6,s*8,1.3,'#f4ecc848')
 line(-6,s*5,-2,s*3,1.1,'#17152385')
 line(-5,s*5,-2,s*4,.63,'#efdbb74a')
 line(6,s*3,3,s*5,1.8,'#221e2795')
 if(r.style===0||r.style===3)line(-6,s*4.8,7,s*6.4,1.45,r.style===3?'#c6ac63':'#a2ae9d')
 if(r.style===5)line(-6,s*4,7,s*7,2,'#332629')
 }
 if(r.style===1)for(let x=-5;x<6;x+=3)line(x,-6,x+1,6,.7,'#251d2880')
 if(r.style===4)path([2,-6,6,-6,5,-3,2,-3],'#bbc0b2')
 path([10,-3,3,-.3,9,3],'#2d2830')
 line(-6,0,4,0,1.1,'#16172588')
 for(let x=-5;x<3;x+=3)spot(x,0,.5,.5,'#ebddbc95')
 let trim=r.accent||'#d4c6a4'
 switch(r.job){
 case 20:case 24:
  path([-9,-6,1,-4,4,0,1,4,-9,6],'#e3d6b9','#725341')
  line(-6,-6,-6,6,1.4,'#ad4138');stain(-4,3,2);break
 case 21:
  for(const s of [-1,1])line(-8,s*5,4,s*6,3,'#262f38')
  line(-2,-6,1,-6,1.4,'#e1b04e');stain(-5,-1,3);break
 case 22:
  for(let i=-7;i<6;i+=4)line(i,-7,i,7,1.7,'#592d29')
  for(let i=-6;i<=6;i+=4)line(-8,i,4,i,1,'#dfad79');break
 case 23:
  for(let i=0;i<10;i++){let x=noise()*10-7,y=noise()*14-7;spot(x,y,2,1,'#f4d589',1);spot(x,y,.8,1.8,'#f9e2ae')}
  break
 case 25:
  for(const s of [-1,1])line(0,s*6,0,s*10,3,'#453932')
  spot(-3,-5,2,2,'#f2ca5a');line(-8,0,4,0,1,'#5a473a');break
 case 14:
  for(let x=-7;x<4;x+=4)for(let y=-6;y<=6;y+=4)spot(x,y,.65,.65,'#437d80')
  line(-6,-5,2,4,1,'#e6efe2');stain(-5,3,2.6);break
 case 15:case 17:
  path([-9,-5,5,-4,6,4,-9,5,-4,0],'#202c3c')
  path([-7,0,5,-3,5,3],'#d7d6c5')
  line(-5,0,4,0,1.7,r.job===15?'#8d3738':'#263557')
  line(-3,5,1,5,1.6,'#e1c78b')
  if(r.job===17)for(const s of [-1,1])for(let j=0;j<3;j++)line(-3+j*2,6*s,-3+j*2,9*s,1,'#f6c562')
  break
 case 16:case 18:
  for(const s of [-1,1]){
   line(-8,5*s,5,7*s,3.8,'#444b42');line(-8,5*s,5,7*s,2,'#e2e3c7')
  }
  line(-5,-7,-5,7,1.7,'#d3d9c4');line(-8,0,4,0,.9,'#303838')
  path([-3,-4,2,-4,2,-1,-3,-1],'#243441');line(-1,-3,1,-3,.7,'#e5ac54');break
 case 19:
  path([-8,-6,2,-7,4,0,2,7,-8,6],'#222f40','#111822')
  for(let j=-5;j<=5;j+=3)line(-6,j,1,j,1,'#526170')
  spot(1,4,1.6,1.5,'#e2b75e');line(-4,-5,4,-5,2,'#101a21');break
 case 12:line(-7,-5,6,-5,2,'#18243b');spot(3,4,2,2,'#f4cd6d');line(-7,4,-7,-5,2,'#c2c8c6');break
 case 13:path([-7,-5,-1,-5,-1,2,-7,2],'#dfd4b3');line(-6,-3,-2,-3,1,'#282128');break
 case 0:case 3:case 10:
 for(let s of [-1,1]){
 line(-7,4*s,6,7*s,3,'#262d3299');line(-7,4*s,6,7*s,1.8,'#dfdec1')
 line(-4,1*s,-4,6*s,1.4,'#dad9b1')
 }
 if(r.job===10)for(let i=-7;i<3;i+=3)line(i,-5,i,5,.9,'#272724')
 break
 case 1:case 5:
 path([-9,-5,1,-6,5,0,1,6,-9,5],r.job===1?'#9db4ac':'#e5dfc8','#453a39',.85)
 if(r.job===1){line(-4,-3,-4,3,2,'#963238');line(-7,0,-1,0,2,'#963238')}
 else for(let i=-8;i<-1;i+=3)line(i,-4,i,4,1,'#977e68')
 break
 case 2:case 9:
 path([-10,-6,2,-7,5,-4,5,5,0,7,-10,6],'#283034','#151b22',1)
 for(let i=-4;i<6;i+=4){line(-8,i,-3,i,2.8,'#4d5958');line(-7,i-1,-5,i-1,.55,'#919683')}
 line(0,-5,0,5,1.8,trim)
 break
 case 4:case 7:
 for(let x=-7;x<7;x+=3)line(x,-7,x,7,1.5,'#191e285e')
 for(let s of [-1,1])line(-8,-5*s,5,6*s,1.25,trim)
 break
 case 6:case 11:
 for(let x=-7;x<8;x+=4)line(x,-6,x,6,1.5,'#151d295c')
 for(let y=-6;y<7;y+=4)line(-7,y,6,y,1.5,'#e8dcb747')
 break
 case 8:
 for(let y of [-6,6])line(-10,y,7,y,2,'#392b28')
 path([-13,-5,-5,-6,-3,-3,-4,5,-13,5],'#655343','#2d2324',1)
 line(-10,-4,-10,4,1.6,trim)
 break
 }
 // Ragged sleeveless coats, double seams and strapped work shirts.
 if(r.cut===1){
  line(-7,-6,6,5,2.4,'#211f21');line(-7,-6,6,5,1.1,'#74553d')
  path([-4,-4,-1,-2,-3,.3,-6,-2],'#b79662','#312826',.6)
 }else if(r.cut===2){
  for(const s of [-1,1]){
   line(-6,s*4,6,s*6,1.6,'#29272a');line(-5,s*4,6,s*6,.6,'#cdb996')
   path([-5,s*3,-2,s*3,-1,s*6,-5,s*6],shade(6,coat),'#232329',.6)
  }
 }
 if(r.decay){
  stain(-4,-4,2.2)
  if(r.decay>=2){
   path([-9,1,-6,-4,-2,-6,3,-4,4,4,0,6,-5,4],'#472627','#392024',.8)
   for(let j=-6;j<3;j+=2.3){
    line(j,-3,j+1,-.5,1.1,'#c1ad89');line(j+1,1,j,3,.95,'#a9947b')
   }
   line(-8,0,3,0,1,'#8f765d')
  }
 }
 if(r.wound>3.9)for(let j=0;j<3;j++)line(-6+j*2,4-j*.6,-4+j*2,7-j*.6,1,'#58202b')

 flecks(15,13,61)
 stain(1+3*Math.sin(r.wound),4*Math.cos(r.wound),3.7)
 stain(-5,noise()*6-3,1.9)
 }),
 skull:sprite(18,16,()=>{
 path([-6,-2,-4,-5,0,-5.6,4,-4.5,6,-2,6,2,4,4.6,0,5.4,-4,5,-6,2],shade(5.2,skin),charcoal,.9)
 for(let s of [-1,1]){
 spot(0,s*5,1.5,.74,skin)
 spot(.3,s*2.4,1.9,1.25,'#34282c',.28*s)
 line(1.5,s*1.4,2,s*3.4,.68,'#c1b293')
 line(-1.8,s*1.6,-2.5,s*3.4,.9,'#62574a')
 }
 line(.4,-.3,-1.8,-.4,1.2,'#c5b498')
 path([-2.4,-2.7,-3.1,.4,-2.6,2,-4,2,-5,0,-4,-2.4],'#38131a')
 line(-3,-1.6,-3,.3,.5,'#c9b296')
 if(r.hat!==0)path([1,-5,4,-5,6,-3,7,1,5,4,1,5,2,3,3,1,2,-3],r.hat===2?coat:r.hair)
 flecks(10,8,26);stain(-4,2.2,2.25)
 }),
 crown:sprite(18,16,()=>{
 let hair=r.hat===0?skin:r.hat===2?coat:r.hair
 path([-7,-2,-5,-5,-1,-6,4,-5,6,-3,6,3,3,5,-2,6,-6,4],shade(6,hair),charcoal,1)
 for(let i=0;i<25;i++){let y=noise()*8-4,x=noise()*7-5;line(x,y,x+2,y-.5,.66,i%2?'#14172377':'#c5ae8b59')}
 if(r.hat===3)line(1,-5,2,5,1.4,'#9e9a8b')
 if(r.hat===2)line(4,-4,4,4,1.8,'#202434')
 switch(r.hat){
 case 14:
  line(-3,-6,-5,0,1.8,'#141d24');line(-5,0,-3,6,1.8,'#141d24')
  for(const s of [-1,1]){spot(-1,6*s,3,2,'#1b2428');spot(-1,6*s,2,1.3,'#df8736')}
  break
 case 15:
  spot(-1,0,6.4,6.3,shade(6,'#263249'));path([2,-5,7,-4,8,0,7,4,2,5],'#101823')
  line(3,-4,3,4,1,'#c8a358');spot(1,0,1.3,2,'#e2bf65');break
 case 13:
 spot(-.3,0,8.2,7.6,'#09101a');spot(-.7,0,7.5,7,shade(7,'#475e73'))
 for(let s of [-1,1]){line(-5,5*s,2,6*s,2,'#17263b');line(-4,4*s,0,5*s,1.4,'#dae3db')}
 line(-6,0,1,0,1.7,'#243548');spot(1,0,1.6,1.8,'#e2bd66')
 path([3,-6,7,-5,8,0,7,5,3,6],'#314356','#101822');line(5,-4,5,4,1.5,'#a3ced4');break
 case 1:
 spot(-5,0,3.4,4.8,r.hair)
 for(let j=-3;j<=3;j++)line(-2,j,-7,j*1.5,.61,'#191716a4')
 break
 case 4:
 path([-6,-4,1,-5,-2,-1,3,4,-4,4],'#765045');stain(-3,-1,2.6);break
 case 5:
 for(let j=0;j<13;j++)spot(Math.sin(j)*5,Math.cos(j)*4.8,1.9,1.5,r.hair)
 break
 case 6:
 spot(0,0,7.5,6.6,'#342919');spot(.6,0,6.7,6.1,shade(6,'#d89e40'))
 line(-5,0,5,0,1.7,'#f8cb6b');line(4,-5,4,5,1,'#8b531f')
 break
 case 7:case 9:
 spot(-1,0,6.6,6.1,shade(6,r.hat===7?'#87acac':'#d1c1a4'))
 for(let j=-4;j<=4;j+=2)line(-5,j,-2,j*.6,.8,'#29363480')
 line(3,-5,3,5,.95,'#ead9bd');break
 case 8:
 spot(0,0,6.7,6.1,shade(6,coat));line(3,-5,3,5,1,'#0a1019')
 path([4,-4,8,-3,8,3,4,4],'#232a32')
 line(1,-1,1,1,1.6,'#c8a36a');break
 case 10:
 for(let i=-4;i<=4;i+=2)line(-5,i,3,i*.9,1.3,'#342524')
 line(2,-5,2,5,2.7,r.accent);break
 case 11:
 spot(-1,0,6.4,5.7,shade(6,coat))
 line(1,-5,1,5,3,'#27242b');line(1,-5,1,5,1,r.accent);break
 }

 stain(-2,2,2.4)
 if(r.decay===3){
  path([-6,-3,-4,-5,1,-5,4,-2,3,2,0,4,-5,3],'#594337','#2d2221',1)
  path([-5,-3,-2,-5,1,-4,3,-2,0,0,1,3,-4,2],'#b9ad8c')
  line(-4,-2,-1,-3,.8,'#dfd1b0');line(-2,0,1,-2,.7,'#685b49')
  spot(3,-3,1.6,1.1,'#2b2022');stain(-4,3,1.7)
 }
 }),
 live:sprite(20,18,()=>{
 spot(2,0,6.2,5.6,shade(5.8,skin))
 for(let s of [-1,1]){
 spot(5.4,s*2.55,2.0,1.48,'#2f171a')
 line(5.6,s*1.9,5.7,s*3.2,1.35,'#ff7d4e')
 spot(5.7,s*2.55,.55,.55,'#ffd38a')
 line(4,s*1.5,3.6,s*4,.82,'#c7bd99')
 }
 line(5,0,8.4,0,1.7,'#d1be9f')
 stain(7,2,1.55)
 })}
 // These headsets and peaked caps extend to the edge of the head sheet.
 const head=art.live.getContext('2d')
 head.save();head.resetTransform()
 if(r.job>=14)head.drawImage(art.crown,0,3,43,48)
 else head.drawImage(art.crown,-1,4,37,46)
 head.restore()
 // Paint small identifying details once, at the same resolution as the limb sheets.
 if(r.strain!=null){
  art.gear=sprite(44,38,()=>{
   const edge='#111719',brass='#c69c5a',web='#36332b'
   function panel(x,y,w,h,col,shine){
    g.fillStyle=edge;g.fillRect(x-1,y-1,w+2,h+2)
    g.fillStyle=col;g.fillRect(x,y,w,h)
    g.fillStyle=shine;g.fillRect(x,y,w,.9);g.fillRect(x,y,.8,h)
    g.fillStyle='#0b101553';g.fillRect(x+w-1,y,1,h);g.fillRect(x,y+h-1,w,1)
   }
   if(r.strain===1){
    // Scavenger's external frame, side canteens, straps and rolled bivvy.
    for(const s of [-1,1]){
     line(-14,6*s,3,10*s,3.4,edge);line(-14,6*s,3,10*s,1.7,'#ae8954')
     panel(-14,s*9-2,10,4,'#55543a','#a89a61')
     panel(-10,s*9-2,2,4,web,brass)
    }
    panel(-17,-7,15,14,'#75683d','#c3ae70')
    panel(-14,-5,9,10,'#958052','#d2b076')
    panel(-6,-6,3,12,'#60462c','#95734a')
    for(let s of [-1,1]){
     line(-16,s*4,-4,s*4,2,web);panel(-10,s*4-1,2,2,'#81775d','#f2da9d')
    }
    panel(-19,-8,4,16,'#456765','#90a898')
    for(let j of [-5,4])line(-19,j,-15,j,1.6,'#282b26')
    panel(-13,-2,5,4,'#9c4431','#e88e51')
    line(-10.5,-1,-10.5,1,1,'#f5deaa');line(-12,0,-9,0,1,'#f5deaa')
    line(-8,-10,-2,-15,1,edge);spot(-2,-15,1,.7,'#da9655')
   }else if(r.strain===0){
    // Torn teal ward gown and a dangling admission tag.
    for(const s of [-1,1]){
     line(-9,6*s,3,8*s,2,'#284e4d');line(-9,6*s,3,8*s,.7,'#abd0ba')
    }
    line(-10,-4,0,7,1.2,'#d2cbb0');panel(-7,3,4,5,'#ddcc9e','#fff1cd')
    line(-6,5,-4,5,.8,'#834135');stain(-10,-5,2.5)
   }else{
    for(const s of [-1,1]){
     path([-10,3*s,-8,9*s,-2,11*s,5,9*s,1,6*s,-5,5*s],'#653939','#2e2024',.8)
     for(let j=0;j<4;j++)line(-8+j*2,6*s,-7+j*2,9*s,1.3,j%2?'#e0c9a2':'#a48168')
    }
   }
  })
  if(r.strain===2){
   g=art.live.getContext('2d');g.save();g.setTransform(3,0,0,3,30,27)
   for(const s of [-1,1]){
    spot(.5,6*s,3,2.3,'#4b2b2a');spot(.5,6*s,2,1.4,'#af6251')
    line(-1,6*s,1,6*s,.8,'#40282a')
   }
   path([-4,-4,3,-6,7,-4,8,3,4,6,-3,4],'#ad9e86','#382f2c',.7)
   for(let i=-3;i<7;i+=2)line(i,-4,i+1,4,1.35,i%3?'#dfd5b7':'#c0b697')
   line(3,-4,6,3,1.4,'#7a4035');stain(5,-2,1.6);g.restore()
  }
 }
 // Live actors retain their sheets. Cap the pool of reusable combinations.
 if(outfitSheets.size>=144)outfitSheets.delete(outfitSheets.keys().next().value)
 outfitSheets.set(key,art)
 return r.art=art
}
function stamp(tile,x,y,a=0,s=1,c=ctx){
 c.save();c.translate(x,y);c.rotate(a);c.scale(s,s)
 c.drawImage(tile,-tile.width/6,-tile.height/6,tile.width/3,tile.height/3);c.restore()
}
function joint(tile,x,y,u,v,c=ctx){
 let length=Math.hypot(u-x,v-y)
 c.save();c.translate((x+u)*.5,(y+v)*.5);c.rotate(Math.atan2(v-y,u-x))
 c.drawImage(tile,-(length+4)*.625,-6,(length+4)*1.25,12);c.restore()
}

// Small shared, hand-pixelled marks. Final poses bake these into the corpse atlas.
const injuryTiles=[
 ['...a....','.abbbb..','..bccba.','.abddcb.','..bccea.','...ab...','....b...','........'],
 ['.a...b..','..bbbcba','.bcddcb.','abcdecba','.bbddcb.','..acbba.','.b.bca..','....b...']
].map(rows=>{
 const tile=document.createElement('canvas');tile.width=tile.height=8
 const g=tile.getContext('2d'),colors={a:'#362327bd',b:'#45101b',c:'#802032',d:'#af3740',e:'#dc9276'}
 rows.forEach((row,y)=>[...row].forEach((k,x)=>{
  if(colors[k]){g.fillStyle=colors[k];g.fillRect(x,y,1,1)}
 }))
 return tile
})
function injury(g,m,bit,x,y){
 const deep=!!(m.deepWounds&bit),size=deep?7:5
 g.drawImage(injuryTiles[+deep],Math.round(x-size/2),Math.round(y-size/2),size,size)
}
function decayLevel(age){
 let u=clamp((age-6)/68,0,1)
 return u*u*(3-2*u)
}
function drawBody(b,settle){
 let f=clamp((time-b.start)/b.span,0,1),v=b.limbs,s=b.twist<0?-1:1
 let t=f*f*(3-2*f),slide=t,turn=b.twist*t,side=0,knee=0,roll=1,reach=0
 let arc=Math.sin(pi*f),impact=0,armLag=0
 switch(b.motion){
 case 0: slide=1-(1-f)**3;impact=arc*4;break
 case 1: // Both knees fold before the torso drops.
 knee=Math.sin(pi*Math.sqrt(f))*10;t=f**3;slide=f*f;reach=arc*7;break
 case 2: turn+=s*1.35*t;side=arc*7*s;roll=1-.56*arc;armLag=arc*12;break
 case 3: turn-=s*.86*t;roll=1-.35*arc;knee=arc*7;slide=Math.sqrt(f);break
 case 4: // Forward pitch, hands out first.
 reach=arc*16;slide=f;t=Math.min(1,f*1.45)**2;knee=arc*4;break
 case 5: turn+=s*2.15*t;slide=1-(1-f)**2;side=s*arc*10;impact=5*arc;break
 case 6: knee=6*arc;slide=.55*t;t=Math.sqrt(t);armLag=arc*8;break
 case 7: roll=1-.64*arc;turn+=s*1.65*Math.sqrt(t);slide=f*f;side=-s*arc*5;break
 case 9: // Trip and skid
 slide=1-(1-f)**2.6;reach=10*arc;turn+=s*.41*t;knee=8*Math.sin(pi*f*1.4);roll=1-.34*arc;break
 case 10: // Slump against an obstruction
 slide=Math.min(1,3*f);t=f*f;knee=12*t;armLag=6*arc;turn+=s*.68*t;roll=1-.28*t;break
 case 11: // Pull the elbows underneath the chest
 t=.63+.37*f;slide=1-(1-f)**4;armLag=7*t;knee=3*t;roll=.86;break
 case 12: // Recoil then drop
 slide=Math.min(1,2.6*f);t=clamp((f-.24)/.76,0,1)**2;impact=arc*4;armLag=11*arc;turn-=s*.4*t;break
 case 13: // One knee gives out
 knee=11*Math.sin(pi*.8*f);reach=6*arc;t=f*f;turn+=s*1.14*f;roll=1-.3*t;break
 case 14: // Airborne tumble
 t=Math.sqrt(f);slide=f;impact=arc*13;turn+=s*2.55*f;roll=.4+.6*Math.abs(Math.cos(pi*f));armLag=12*arc;break
 case 15: // Shoulder roll
 slide=1-(1-f)**2;turn-=s*1.92*t;roll=1-.61*arc;armLag=5*t;knee=7*arc;break
 case 16: // Curl onto one side
 knee=7*t;roll=1-.42*t;armLag=9*t;turn+=s*.98*t;reach=5*arc;break
 case 8: slide=1.1*t;impact=9*arc;turn+=s*.55*arc;armLag=arc*7;break
 }
 turn+=(b.settleTurn||0)*f*f*(3-2*f)
 if(b.wallHit){
  // Arrest travel at contact, then let the knees and shoulders buckle in place.
  const buckle=Math.sin(pi*clamp((f-.38)/.62,0,1))
  slide=Math.min(1,slide*1.45);side=0
  knee+=buckle*(b.cover?10:6);armLag+=buckle*6
  roll*=1-.22*buckle;turn+=s*.19*buckle
  if(b.cover){impact+=5*buckle;reach-=6*t;knee+=4*t}
 }
 let x=b.x+b.dx*slide-Math.sin(b.a)*side,y=b.y+b.dy*slide+Math.cos(b.a)*side
 // Rhythmic arterial blood spurts from severed neck/shoulder stumps while the corpse collapses!
 if(!settle&&(b.lost&19)&&f<.85&&(time-(b.lastSpurt||0))>.085){
  b.lastSpurt=time
  let spurtA=b.a+(b.lost&16?0:b.lost&1?-1.1:1.1)+(rnd(2)-1)*.45
  let sx=x+Math.cos(b.a)*(b.lost&16?9:2),sy=y+Math.sin(b.a)*(b.lost&16?9:2)
  let count=(b.lost&16)?3:1
  for(let k=0;k<count;k++)piece(sx,sy,spurtA+(rnd(2)-1)*.35,48+rnd(95),'blood',['#6e0b18','#8f1422','#450710'][k%3],1.05,b.look,6)
  if(clearSight({x:sx,y:sy}))mote(sx,sy,spurtA,65+rnd(105),1.2+rnd(1.2),.14+rnd(.1),5)
 }
 if(f===1&&!b.down){
 b.down=true
 if(!b.wallHit)stain(x+b.dx*.36,y+b.dy*.36,b.a,11+rnd(9),6+Math.floor(rnd(6)),true)
 stain(x,y,b.a,7+rnd(5),15+Math.floor(rnd(3)))
 if(b.lost&16)stain(x+Math.cos(b.a)*11,y+Math.sin(b.a)*11,b.a,8+rnd(5),Math.floor(rnd(6)),true)
 if(b.wallHit&&!b.cover)castWallSpatter(x,y,b.a,34,2)
 if(dist(b,p)<390&&time-b.start<b.span+.13&&clearSight({x,y})){
 let wet=!shelter(b)&&rainPower(time)>.22
 playFX('flesh',.14+.09*b.scale,b,.52+rnd(.21))
 if(wet)playFX('splash',.115,b,.66+rnd(.3))
 if(b.wallHit)playFX(b.cover?'wood1':'masonry',.115,b,b.cover?.84:.7)
 if(wet){
  for(let j=0;j<6;j++)mote(x,y,b.a+rnd(5)-2.5,24+rnd(68),1.05,.16+rnd(.15),6)
 }else{
  let drops=rnd(1)<.6?(2+Math.floor(rnd(4))):0
  for(let j=0;j<drops;j++)mote(x,y,b.a+rnd(5)-2.5,22+rnd(66),.85+rnd(.9),.14+rnd(.13),5)
  let mistChance=(b.lost||b.head||b.wallHit)?.55:.32
  if(rnd(1)<mistChance){
   let puffs=1+Math.floor(rnd(3))
   for(let j=0;j<puffs;j++)mote(x+(rnd(2)-1)*6,y+(rnd(2)-1)*6,rnd(pi*2),10+rnd(32),5+rnd(4.5),.22+rnd(.22),2)
  }
 }
 }
 }
 if(!settle&&(Math.abs(p.x-x)>480*view()+48||Math.abs(p.y-y)>270*view()+48))return
 if(!settle&&!spectating()&&(x+54<sightBounds.left||x-54>sightBounds.right||y+54<sightBounds.top||y-54-(b.lift||0)>sightBounds.bottom))return
 let r=b.look,a=b.a+turn,ink=settle?poseSlot(b,x,y):c
 ink.save();ink.globalAlpha=1;ink.translate(x,y);ink.rotate(a);ink.scale(b.scale,b.scale)
 oval(-1,2,13+14*t,11,'#0509126b',0,ink)
 ink.translate(0,-b.lift*(1-t)-impact);ink.scale(1,roll)
 paintCorpse(infectedArt(r))
 ink.restore()
 if(settle){ink.restore();indexBody(b,x,y,a,roll);r.art=null;b.look=null;b.limbs=null}
 function paintCorpse(art){
 for(let sign of [-1,1]){
 let j=sign<0?0:1,hip=-5-3*t,kx=hip-4-(6+v[j]*3)*t+knee,ky=sign*(4+(v[j]*6-1)*t+knee*.45)
 let bend=(v[4+j]-.45)*1.62*t+(b.motion===16?s*1.05:b.motion===13&&sign===s?1.33:0)*t,fx=kx-(4+7*t)*Math.cos(bend),fy=ky+Math.sin(bend)*10
 if(b.lost&(sign<0?4:8)){oval(hip,sign*4,4.2,3.4,'#520d19',0,ink);oval(hip-1,sign*4,2.4,1.8,'#9c222a',0,ink);dot(hip-1.2,sign*4,1,'#ded0b8');continue}
 joint(art.thigh,hip,sign*3.7,kx,ky,ink);joint(art.calf,kx,ky,fx,fy,ink)
 stamp(art.boot,fx,fy,pi+sign*(.66+v[j]*.74),1,ink)
 const leg=sign<0?16:32
 if(b.wounds&leg)injury(ink,b,leg,kx,ky)
 }
 for(let sign of [-1,1]){
 let j=sign<0?0:1,sx=4*t,sy=sign*7.7
 if(b.lost&(sign<0?1:2)){oval(sx,sy,4.2,3.4,'#520d19',0,ink);oval(sx+.5,sy,2.4,1.9,'#a6222c',0,ink);dot(sx+.6,sy,1.1,'#e2d4bc');continue}
 let alpha=sign*(.47+v[j+2]*2.22)*t+sign*(1-t)*.48
 let ex=sx+Math.cos(alpha)*9-armLag*.49+reach*.33,ey=sy+Math.sin(alpha)*9
 let beta=alpha+sign*(v[j+4]-.67)*2.8*t-sign*.72*(1-t)
 let hx=ex+Math.cos(beta)*9+reach*.42-armLag*.46,hy=ey+Math.sin(beta)*9
 joint(art.sleeve,sx,sy,ex,ey,ink);joint(art.forearm,ex,ey,hx,hy,ink);stamp(art.hand,hx,hy,beta,.91,ink)
 }
 ink.save();ink.scale(1,r.build||1);stamp(art.torso,0,0,b.twist*.28*t,.95,ink)
 if(art.gear)stamp(art.gear,2,0,b.twist*.28*t,.95,ink)
 if(b.wounds&4)injury(ink,b,4,-3,(b.chestSide||1)*3)
 for(const sign of [-1,1])if((b.wounds&~b.lost)&(sign<0?1:2))injury(ink,b,sign<0?1:2,2,sign*7)
 ink.restore()
 let nx=3+12*t,ny=(v[0]-.5)*5*t
 if(b.lost&16){oval(10,0,4.6,4.8,'#4f0c18',0,ink);oval(10.6,0,3,3.2,'#a8222a',0,ink);oval(10.8,0,1.4,1.4,'#e6d8be',0,ink)}
 else{
 stroke(8*t,0,nx,ny,5,'#69544a',ink)
 stamp(b.face?art.skull:art.crown,nx,ny,(v[1]-.5)*1.85*t,.94,ink)
 if(b.wounds&8)injury(ink,b,8,nx+1,ny-1)
 }
 }
 }

// Cache local artwork by shape, clothing and decay stage. Rotation and bounce stay live.
const debrisTiles=new Map()
function remains(f){
 let stage=Math.floor((1-f.life/f.total)*5)
 if(f.tileStage!==stage){
  let r=f.look,key=f.type+':'+f.form+':'+stage
  if(f.type==='arm'||f.type==='leg'||f.type==='head'||f.type==='body')key+=':'+r.skin+r.shirt+r.hair+(r.style%2)
  let tile=debrisTiles.get(key)
  if(!tile){
   tile=document.createElement('canvas');tile.width=tile.height=48
   let ink=tile.getContext('2d'),old=ctx
   ink.translate(24,24);ink.scale(1.2,1.2)
   try{ctx=ink;paintRemains(f,ink,stage/5)}finally{ctx=old}
   if(debrisTiles.size>=512)debrisTiles.delete(debrisTiles.keys().next().value)
   debrisTiles.set(key,tile)
  }
  f.tile=tile;f.tileStage=stage
 }
 let w=40*f.size
 c.drawImage(f.tile,-w/2,-w/2,w,w)
}
function paintRemains(f,c,age){
 function oval(x,y,w,h,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,2*pi);c.fill()}
 function stroke(x,y,u,v,w,col){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()}
 let k=f.form,r=f.look
 function weather(color,target){
 let from=parseInt(color.slice(1),16),to=parseInt(target.slice(1),16)
 let channel=s=>Math.round(((from>>s)&255)*(1-age)+((to>>s)&255)*age)
 return 'rgb('+channel(16)+','+channel(8)+','+channel(0)+')'
 }
 let skin=weather(r.skin,'#806c6a'),cloth=weather(r.shirt,'#51484c'),ink='#17171e',red=weather('#66111c','#49252b'),fresh=weather('#a62b2b','#613136'),bone='#d5b09a'
 c.scale(1,k%2?1:-1)
 function stump(x,y,w){
 oval(x,y,w*.83,w,red)
 oval(x-.5,y-.4,w*.58,w*.67,fresh)
 stroke(x-1,y,x-2.1-k*.28,y-.6,1.45,bone)
 for(let j=0;j<3;j++)stroke(x-1,y+j-1,x-3-j%2,y+j-1.4,.65,red)
 }
 if(f.type==='gib'){
  // Meaty organ / flesh chunk with dark outline, arterial red core & wet specular glint
  let w=3.2+(k%3)*1.1,h=2.2+(k%2)*.9
  oval(0,0,w+1,h+1,ink);oval(0,0,w,h,red);oval(.4,-.3,w*.68,h*.65,fresh)
  oval(-w*.3,.4,w*.4,h*.35,'#450914');dot(-.6,-.5,.7,'#f2948a88')
  return
 }
 if(f.type==='bone'){
  // Snapped ivory rib / femur bone shard tipped with fresh crimson marrow
  let len=4.2+(k%3)*1.4
  stroke(-len,0,len,0,3.2,ink);stroke(-len,0,len,0,2,bone);stroke(-len+1,-.4,len-1,-.4,.7,'#f4ead6')
  oval(-len,0,1.7,1.4,fresh);oval(len,0,1.4,1.2,red)
  return
 }
 if(f.type==='brain'){
  // Wet pinkish-crimson brain/skull splatter chunk from explosive headshots
  let w=3.1+(k%3)*.8,h=2.4+(k%2)*.7
  oval(0,0,w+.9,h+.9,ink);oval(0,0,w,h,weather('#b85258','#6b3b40'))
  oval(.5,.2,w*.55,h*.55,fresh);stroke(-1.4,-.4,1.2,.6,.8,'#6a121e')
  dot(-.5,-.6,.6,'#f7c0beaa')
  return
 }
 if(f.type==='head'){
 let w=[6.2,5.6,6,6.3,5.7,6][k]
 // Ragged bloody severed neck stump & protruding spinal nub trailing off the head
 oval(-w*.75,0,3.2,3.4,ink);oval(-w*.72,0,2.5,2.7,red);oval(-w*.72,0,1.5,1.6,fresh)
 stroke(-w*.75,0,-w-2.4,(k%2?.6:-.6),1.5,bone)
 oval(0,0,w+1,5.9,ink);oval(.2,-.3,w,5.2,skin)
 oval(-1.7,-1.4,4.6,3.9,r.hair)
 if(k===1||k===4)oval(-2,-1,4.2,4.2,red)
 if(k===2||k===5){box(-3,-5,4,10,cloth);box(0,-4,2,8,ink)}
 // Hollow bloody eye sockets, smashed jaw & blood smears
 oval(2,-2,1.4,1.1,ink);oval(2,2,1.4,1.1,ink);dot(2,-2,.55,'#e3ddbf')
 stroke(4.2,-1.3,4.2,1.3,1.9,red);oval(k%3-2,3,2.5,1.5,fresh)
 if(k===0||k===3)stroke(3,2,6.2,2,1.5,bone)
 return
 }
 if(f.type==='body'){
 let w=[9,10,8,10,9,8][k],h=[11,9,10,12,10,9][k]
 oval(-1,0,h+2,w+1,ink);oval(0,0,h,w,cloth)
 for(let side of [-1,1]){
 oval(3,side*(w-1),4,2.7,cloth)
 stroke(-6,side*4,4,side*(w-2),1.45,'#10131c66')
 if(r.style%2)stroke(-5,side*5,3,side*7,1,'#d3d0b76b')
 }
 box(-h+1,-6,3,12,'#292127');box(-h+1,-1,3,3,'#81755f')
 stroke(-6,0,5,0,1,ink)
 stump(h-1,0,3.6)
 let x=[1,-3,3,-1,1,-4][k],y=[-3,3,1,-2,3,-1][k]
 rot(x,y,k*.64,()=>{
 c.scale(5+k%3,4);c.fillStyle=red;c.fill(pools[k])
 })
 for(let j=0;j<2+k%3;j++){
 let u=x-3+j*1.8
 stroke(u,y-2,u+1,y+1,1.25,bone);dot(u+1,y+1,.68,fresh)
 }
 if(k%2===0)stroke(2,5,-5,6,1.8,red)
 return
 }
 let arm=f.type==='arm',bend=(arm?[1,4,6,-3,-6,2]:[2,5,-4,0,6,-2])[k]
 let length=(arm?8:10)+[0,1,-1,2,-2,1][k],wide=arm?5:7
 let fabric=arm?cloth:['#373b40','#333745','#4b4840','#252d35','#4b4c53','#3d3531'][k]
 let lower=arm?(k===2||k===5?cloth:skin):(k===1||k===4?skin:fabric)
 stroke(-length,0,0,0,wide+1.6,ink);stroke(0,0,length-2,bend,wide+.4,ink)
 stroke(-length,0,0,0,wide,fabric);stroke(0,0,length-2,bend,wide-1,lower)
 stroke(-length+1,-1.4,-2,-1.4,1,'#ffffff38')
 oval(-.4,0,wide*.45,wide*.46,k===3?red:fabric)
 if(k%2)stroke(-4,-wide*.42,-4,wide*.42,1.4,'#c9b9a277')
 stump(-length,0,wide*.54)
 rot(length-2,bend,Math.atan2(bend,length-2),()=>{
 if(arm){
 oval(1,0,2.4,1.85,skin);stroke(0,0,1,-2.6,1.1,skin)
 for(let j=-1;j<=1;j++)stroke(2,j,3.8+(j===0?.8:0),j*1.46,.85,k===4?red:skin)
 }else{
 stroke(0,-1,1,3+k%2,5,ink);stroke(.1,-1,1,2,3,'#383539')
 stroke(3,-1,3,3,.9,'#726859')
 }
 })
}

function piece(x,y,a,s,type,col,life,look=null,lift=0){
 // Under sustained fire, reserve capacity for limbs rather than tiny particles.
 let count=fragments.length
 if(type==='blood'&&count>125&&(count>=300||rnd(1)<.78))return
 if((type==='gib'||type==='brain'||type==='bone')&&count>190&&(count>=370||rnd(1)<.75))return
 let form=Math.floor(rnd(6))
 let dz=type==='blood'?14+rnd(52):type==='head'?90+rnd(95):type==='arm'||type==='leg'?70+rnd(85):type==='gib'||type==='bone'||type==='brain'?65+rnd(105):type==='body'?38+rnd(32):55+rnd(78)
 let spin=type==='head'?(rnd(1)<.5?1:-1)*(10+rnd(16)):rnd(28)-14
 fragments.push({look,form,size:.84+rnd(.34),x,y,a:type==="blood"?a:rnd(6.28),spin,v:Math.cos(a)*s,u:Math.sin(a)*s,h:lift+(type==="shell"?3:type==='head'?13:9),dz,type,col,life,total:life})
 if(fragments.length>520){
  let discard=72,keep=0
  for(let f of fragments){
   if(discard&&(f.landed||f.type==='shell'||f.type==='blood')){discard--;continue}
   fragments[keep++]=f
  }
  fragments.length=keep
  if(discard)fragments.splice(0,discard)
 }
}
// Short-lived effects are separate from gameplay collision and the persistent stains.
const motes=[],traces=[],scuffs=[]
let cameraX=0,cameraY=0,critical=false,confirmTime=0,rumbleTime=0

// One rolling composite per individual outfit, using the same 96px tiles as
// crowdPose. Keep phase absolute: head swing and footfalls have different periods.
function stampWalker(m,t,base){
 if(m.rise||(m.k>1&&(m.k!==3||m.wind>0||m.flight>0))||m.roamer||m.trip||m.rushAttack||m.dazedUntil>t||
    m.pounce||m.sleeping||m.woke!=null&&time-m.woke<standSeconds||
    m.lost||m.lift||m.climb||m.heavy||m.screamer||m.stalker||m.official||
    m.officer||m.security||m.helmeted||m.bomber||m.bankGuard||m.strain||
    m.flash>0||m.stagger||m.biting>time||m.charging||t-m.strike<.29||
    m.wind>0||m.pushUntil>t||m.limpSide||m.wounds||m.wounded||m.shamble||
    m.blind||m.riot||m.clippedLeg||p.grabber===m||restingGuard(m)||(m.x-p.x)**2+(m.y-p.y)**2<=3025)return false
 const r=design(m),cycle=stepPhase(m,t,r),frame=Math.floor(cycle*8/pi)
 const scale=r.size*(m.k===1?.94:1),x=Math.round(m.x),y=Math.round(m.y)
 oval(x+3,y+5,16*scale,14*scale,'#01091389')
 let tile=crowdFrames.get(m)
 if(tile&&tile.outfit===r&&tile.kind===m.k&&tile.sample===tile.at&&t>=tile.at&&
    (t<tile.until||tile.frame===frame)){
  c.translate(x,y);c.rotate(m.a)
  c.drawImage(tile.g.canvas,-32,-32,64,64)
  c.setTransform(base)
 }else{
  if(tile)tile.until=-Infinity
  crowdPose(m,t,cycle)
  tile=crowdFrames.get(m)
  tile.outfit=r;tile.kind=m.k;tile.frame=frame;tile.sample=tile.at
 }
 return true
}
