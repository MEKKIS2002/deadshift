// Draw at native pixel resolution once per model, before the map rotates it.
const militarySheets=new Map()
function militarySheet(model){
 if(militarySheets.has(model))return militarySheets.get(model)
 const sheet=document.createElement('canvas'),prev=ctx
 sheet.width=176;sheet.height=92
 try{
  ctx=sheet.getContext('2d');ctx.translate(88,46)
  const cargo=model==='truck',patrol=model==='patrol',R=seeded(cargo?411:patrol?765:123)
  const L=cargo?74:patrol?62:54,W=cargo?29:patrol?30:25
  const ink='#10171a',deep='#252e28',low='#3e4939',olive=patrol?'#77785c':'#6c7759',rim='#a6ab87',sand='#cec39c'
  function plate(x,y,w,h,color,cut=2){
   pixPanel(x,y,w,h,color,{mat:'metal',cut,shadow:false,seed:w*18+h})
   box(x+cut,y+1,w-cut*2,1,'#faf6ca36');box(x+cut,y+h-3,w-cut*2,2,'#050d163d')
  }
  function round(x,y,r,col){
   for(let n=-r;n<=r;n++){const half=Math.round(Math.sqrt(r*r-n*n));box(x-half,y+n,2*half+1,1,col)}
  }
  function vents(x,y,w,h){
   box(x,y,w,h,ink)
   for(let j=1;j<h;j+=3){box(x+1,y+j,w-2,1,'#65705b');box(x+2,y+j+1,w-3,1,'#333d36')}
  }
  function tie(x,y){
   box(x,y,4,4,ink);box(x+1,y,2,3,'#a39c7a');box(x+1,y+1,2,1,deep)
  }
  function locker(x,y,w,h){
   plate(x,y,w,h,'#595d40')
   for(const u of [x+3,x+w-6]){box(u,y,3,h,'#292e23');box(u,y,1,h,'#959068');tie(u-1,y+3)}
   box(x+7,y+4,w-14,3,sand);box(x+8,y+5,w-16,1,'#645f47')
  }
  function spare(x,y){
   round(x+1,y+2,11,'#0a1014ad');round(x,y,11,ink);round(x,y,9,'#303539')
   for(let i=0;i<16;i++){
    const a=i*pi/8
    box(x+Math.cos(a)*9-1,y+Math.sin(a)*9-1,2,2,i>8?'#525855':'#202528')
   }
   round(x,y,6,ink);round(x,y,5,olive);round(x,y,3,deep);box(x-1,y-1,3,3,rim)
  }
  // Chassis, exposed rubber and tread.
  plate(-L+3,-W+5,2*L-1,2*W-4,'#1d2424',5)
  for(const s of [-1,1])for(const x of cargo?[-57,-29,49]:[-L+19,L-18]){
   const y=s*(W-1)-6
   plate(x-12,y,24,12,'#1b2121',3)
   for(let i=-9;i<11;i+=4){box(x+i,y+1,2,10,'#353b38');box(x+i+1,y+1,2,2,'#535851')}
  }
  plate(-L,-W+2,2*L,2*W-4,low,5)
  const glass=cargo?35:patrol?13:10
  const cab=cargo?14:patrol?-22:-30
  plate(cab-2,3-W,glass-cab+14,2*W-6,olive,4)
  for(const s of [-1,1]){
   ctx.save();ctx.scale(1,s)
   // Door glass, seals, sill, handles, hinges, wing mirror.
   box(cab, W-8,glass-cab,6,ink)
   box(cab+3,W-7,glass-cab-6,3,'#324552')
   box(cab+4,W-7,glass-cab-9,1,'#73848a')
   box(cab,W-3,glass-cab,2,s<0?rim:low)
   if(!cargo){box(cab+17,W-8,3,7,low);box(cab+18,W-8,1,5,rim)}
   box(cab+3,W-4,6,2,ink);box(glass-4,W-4,3,2,sand)
   box(glass+1,W-6,2,11,ink);plate(glass-4,W+2,9,5,low);box(glass-3,W+3,4,1,'#91a7a3')
   // Armored fenders and recessed lamps.
   plate(glass+8,W-12,L-glass-9,11,olive,3)
   box(glass+11,W-10,L-glass-15,1,rim)
   box(L-7,W-10,6,8,ink);box(L-5,W-9,3,5,'#b6a57b');box(L-4,W-9,2,3,'#fff1c0')
   box(L-6,W-3,4,2,'#cf7736')
   box(-L,W-11,4,8,ink);box(1-L,W-10,2,4,'#ae4230');box(1-L,W-5,2,1,'#e69845')
   ctx.restore()
  }
  // Split windshield with a sloped edge, reflected sky and wiper blades.
  const h=W-8
  for(let y=-h;y<=h;y++){
   const shift=Math.floor(Math.abs(y)/6)
   box(glass-shift,y,13,1,ink)
   if(Math.abs(y)>1&&Math.abs(y)<h-1){
    box(glass-shift+1,y,9,1,y<0?'#344e5b':'#253d47')
    box(glass-shift+2,y,2,1,'#77939b')
    box(glass+5-shift+Math.floor((y+h)%9/4),y,1,1,'#526d74')
    box(glass+9-Math.floor(Math.abs(y)/3),y,1,1,ink)
   }
  }
  // Raised hood, grille guard, winch and towing eyes.
  plate(glass+11,-h+1,L-glass-15,2*h-2,olive,3)
  vents(glass+14,-9,L-glass-22,18)
  for(const y of [-h+3,h-5])box(glass+14,y,L-glass-22,2,y<0?rim:low)
  plate(L-4,-h,6,2*h,'#444a40')
  for(let j=-h+2;j<h-1;j+=3)box(L-3,j,4,1,ink)
  plate(L-3,-6,8,12,'#333e39')
  for(let i=-4;i<=4;i+=2)box(L-1,i,4,1,'#84867b')
  for(const s of [-1,1])tie(L-1,s*11-2)
  plate(cab,-W+7,glass-cab,2*W-14,olive,3)
  if(cargo){
   // Open tail, recessed load and stretched canvas over five steel bows.
   plate(-72,-25,85,50,'#333e33')
   for(let j=0;j<5;j++)box(-70,-21+9*j,16,1,'#191d19')
   locker(-69,-17,22,15);locker(-70,0,21,18)
   for(let y=-24;y<=24;y++){
    const tone=['#93916b','#878663','#787b5a','#65694e','#50553e','#393e30'][Math.floor((y+24)/9)]
    box(-54+Math.round(Math.cos(y*.26)*2),y,65,1,tone)
   }
   for(let x=-53;x<=8;x+=15){
    for(let y=-24;y<=24;y++){
     const u=x+Math.round(y*y/300)
     box(u-1,y,2,1,'#3139279e');box(u+1,y,2,1,'#e8e1ac55')
     if(R()<.28)box(u+3,y,Math.ceil(R()*6),1,'#282f253d')
    }
    for(const y of [-26,22])tie(x,y)
   }
   for(const x of [-40,-10]){
    box(x,-25,4,50,'#30382b');box(x+1,-24,1,48,'#827952');tie(x,14)
   }
   for(let j=0;j<50;j++)box(-51+R()*58,R()*44-22,2,1,'#f9e4b02b')
   for(const y of [-12,-6,0,6,12])box(17,y,13,2,low)
   round(22,-8,7,deep);round(22,-8,5,olive);box(19,-10,6,1,rim)
   box(11,-29,4,17,ink);box(12,-28,2,13,'#787973')
  }else{
   plate(-L+4,-W+5,L+cab-5,2*W-10,low)
   if(patrol){
    spare(-43,-8);locker(-56,6,30,16)
    for(let j=0;j<4;j++)box(-17+j*6,-16,3,32,'#525e45')
    plate(-17,-12,23,24,'#88876a')
    box(-9,-9,6,18,'#e0dbc1');box(-15,-3,18,6,'#e0dbc1')
    for(const y of [-25,22]){box(-17,y,19,4,ink);box(-16,y+1,17,2,'#a94f36')}
   }else{
    locker(-49,-17,19,15);locker(-49,1,19,15)
    plate(-59,-11,10,22,'#222724')
    for(let i=-9;i<11;i+=4)box(-58,i,7,2,'#454840')
    // Cupola, hinge, bolted rim and offset hatch handle.
    for(const [r,col] of [[14,ink],[13,low],[11,'#99a082'],[10,deep],[8,olive]])round(-10,0,r,col)
    for(let i=0;i<12;i++)box(-10+12*Math.cos(i*pi/6),12*Math.sin(i*pi/6),1,1,sand)
    box(-20,-5,4,10,deep);box(-19,-4,2,8,rim)
    box(-8,-4,3,9,deep);box(-7,-4,1,7,rim)
    box(-26,-14,4,28,'#404936')
   }
   for(let i=0;i<26;i++)box(cab-1-i,-W+7-Math.floor(i*.32),2,1,'#151c20')
   round(cab,-W+7,3,ink);round(cab,-W+7,2,rim)
  }
  for(let j=0;j<95;j++){
   const x=R()*(2*L-12)-L+6,y=(R()<.5?-1:1)*(W-4-R()*5)
   box(x,y,1+Math.floor(R()*3),1,j%3?'#251c1666':'#dcc49877')
  }
 }finally{ctx=prev}
 // Bake the contact shadow into the sprite, including the tire and mirror contours.
 const final=document.createElement('canvas')
 final.width=sheet.width;final.height=sheet.height
 const g=final.getContext('2d')
 g.drawImage(sheet,3,4);g.globalCompositeOperation='source-in'
 g.fillStyle='#03070b88';g.fillRect(0,0,176,92)
 g.globalCompositeOperation='source-over';g.drawImage(sheet,0,0)
 militarySheets.set(model,final)
 return final
}
function militaryBody(x,y,angle,model){
 const sheet=militarySheet(model)
 rot(x,y,angle,()=>{
  ctx.imageSmoothingEnabled=false
  ctx.drawImage(sheet,-88,-46)
 })
}
