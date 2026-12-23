// Front-view equipment silhouette. Draw at native resolution, then scale with nearest pixels.
function drawOperator(canvas){
 const ctx=canvas.getContext('2d'),kit=p.kit
 const ink='#0a0e10',dark='#20282a',cloth='#394449',fold='#505d5d',rim='#84918a',strap='#252c26'
 const plate=kit.vest?'#56604a':cloth,edge=kit.vest?'#889071':fold
 const r=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
 for(const side of [1,-1]){
  ctx.save()
  ctx.translate(32,0);ctx.scale(side,1)
  // Boots, cargo trousers and knee guards
  r(0,56,13,18,ink);r(3,64,12,22,ink);r(5,85,10,21,ink)
  r(1,61,11,12,cloth);r(4,70,10,14,cloth);r(6,84,8,19,cloth)
  r(6,66,5,11,fold);r(5,73,2,9,dark);r(5,79,8,2,dark)
  r(10,69,6,10,ink);r(11,70,4,8,plate);r(10,70,6,2,edge);r(12,73,2,1,dark)
  r(6,83,9,9,ink);r(7,84,7,6,plate);r(8,85,5,1,edge);r(7,94,6,2,dark)
  r(5,102,10,8,ink);r(5,107,14,6,ink);r(6,103,8,6,kit.boots?'#594c3c':dark)
  r(7,108,10,3,kit.boots?'#73624b':cloth);r(8,104,5,1,rim);r(8,106,5,1,fold)
  // Pack, sleeves and gloves
  r(7,21,10,32,ink);r(11,22,5,25,strap);r(12,24,3,3,edge)
  r(10,27,11,20,ink);r(15,41,8,20,ink);r(12,28,7,17,cloth)
  r(14,29,5,3,fold);r(18,33,2,6,fold);r(16,41,5,4,dark)
  r(16,46,6,11,cloth);r(16,49,5,2,fold);r(16,54,5,2,dark)
  r(15,58,8,9,ink);r(16,59,6,6,kit.gloves?'#48483e':'#996e50');r(15,60,2,4,fold)
  r(17,61,1,4,dark);r(20,61,1,4,dark)
  // Carrier, webbing, magazine pouches and belt
  r(0,20,6,10,ink);r(0,25,13,35,ink);r(0,26,11,31,cloth)
  r(6,24,5,20,strap);r(7,25,3,14,edge);r(7,29,3,4,dark)
  r(0,34,10,19,plate);r(0,34,8,1,edge)
  if(kit.vest||vestCapacity()){
   for(let y=38;y<47;y+=3){r(0,y,10,1,strap);r(3,y,1,2,edge)}
   for(let x of [1,7]){r(x,46,6,10,ink);r(x+1,47,4,8,plate);r(x+1,47,4,2,edge);r(x+2,50,2,3,strap)}
  }
  r(0,57,13,5,ink);r(3,58,7,2,strap);r(0,58,3,3,rim);r(0,59,2,1,ink)
  // Hood, headset, mask and visor
  r(0,6,7,16,ink);r(0,10,6,10,dark);r(0,12,6,4,'#92694e');r(1,13,4,2,ink);r(2,13,1,1,'#c5b99c')
  r(0,17,5,5,cloth);r(0,19,4,1,dark);r(5,13,3,6,ink);r(6,14,2,4,fold)
  r(0,3,5,8,ink);r(0,5,7,6,ink);r(0,6,6,4,kit.helmet?plate:dark)
  if(kit.helmet){r(0,4,5,6,plate);r(0,5,4,1,edge);r(0,9,8,2,strap);r(0,8,2,4,ink);r(0,9,1,2,rim)}
  if(rig().owned[3]&&fieldActive(3)){r(0,12,6,4,ink);r(1,12,4,2,'#638589')}
  ctx.restore()
 }
 r(47,34,4,4,'#263539');r(48,35,2,1,'#dbac55');r(23,32,3,5,ink);r(24,28,1,7,dark)
}
