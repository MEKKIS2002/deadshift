// Shared front portrait. Draw at twice the old resolution, with whole-pixel
// scanlines so the same seams and facial features survive inventory scaling.
function drawOperator(canvas,kit=p.kit,a=playerOutfit(),preview=false){
 canvas.width=128;canvas.height=232
 const g=canvas.getContext('2d'),ink='#0c1114',metal='#a5a799',f=a.female
 const palette=c=>[-.58,-.34,-.16,0,.13,.26].map(v=>shadeHex(c,v))
 const j=palette(a.jacket),t=palette(a.pants),h=palette(a.hair),s=palette(a.skin)
 const boot=palette(kit.boots?'#62503e':'#35393a'),v=palette('#586047')
 // Snap both edges after fitting the silhouette. Fractional canvas scales
 // otherwise leave translucent seams on narrow sleeves and pocket flaps.
 let width=1
 const px=x=>Math.round(x*width)
 const rect=(c,x,y,w,l)=>{g.fillStyle=c;g.fillRect(px(x),y,Math.max(1,px(x+w)-px(x)),l)}
 function shape(c,...pts){
  const ys=pts.filter((_,i)=>i%2),end=Math.max(...ys)
  g.fillStyle=c
  for(let y=Math.min(...ys);y<end;y++){
   const cuts=[]
   for(let i=0,k=pts.length-2;i<pts.length;k=i,i+=2){
    const u=pts[i+1],b=pts[k+1]
    if((u>y)===(b>y))continue
    cuts.push(Math.round(pts[i]+(y+.5-u)*(pts[k]-pts[i])/(b-u)))
   }
   cuts.sort((x,y)=>x-y)
   for(let i=0;i<cuts.length;i+=2)g.fillRect(px(cuts[i]),y,px(cuts[i+1])-px(cuts[i]),1)
  }
 }
 // Mirror around the spine. One shoulder catches the key light.
 for(const side of [-1,1]){
  g.save();g.translate(64,0);g.scale(side,1)
  const lit=side<0?1:0
  g.save()
  width=f?.9:1
  // Cargo legs, weighted folds, reinforced knees and side pockets.
  shape(ink,0,103,20,103,24,123,23,151,25,161,23,170,26,180,24,202,22,211,8,211,6,198,7,181,5,174,6,161,2,135,0,130)
  shape(t[1],0,109,19,108,22,126,21,153,23,161,21,171,24,181,22,202,9,205,8,182,7,172,8,162,4,131,0,126)
  shape(t[2+lit],3,113,17,112,21,127,18,152,21,160,11,164,7,146,9,139)
  shape(t[3+lit],4,114,18,114,11,121,8,132)
  shape(t[0],1,120,12,128,6,126,4,142)
  shape(t[1],8,146,19,155,13,154,10,158)
  shape(t[4],10,156,19,159,12,160)
  shape(ink,17,134,26,131,26,149,21,153,16,151)
  shape(t[2+lit],18,135,25,134,24,148,18,150)
  rect(t[0],18,139,7,2);rect(t[4],18,135,7,2);rect(metal,21,138,1,1)
  shape(t[0],8,164,21,161,22,173,17,178,10,175)
  shape(t[2+lit],9,165,19,163,20,171,16,175,11,173)
  shape(t[4],10,165,18,164,15,166,11,168)
  shape(t[2+lit],11,177,20,180,22,189,16,193,21,194,11,199,9,187,16,184)
  for(const y of [182,192,198])shape(t[0],9,y,22,y-3,17,y,12,y+2)
  // Offset side seams and a stitched patch on the left knee.
  rect(t[4],18,135,2,12);rect(t[1],21,143,3,4)
  if(lit){
   rect(t[1],10,166,8,6);rect(t[3],11,167,6,4)
   for(let x=10;x<18;x+=3)rect(t[5],x,166,1,1)
  }
  rect(t[3],11,180,2,4);rect(t[4],12,187,4,1)
  rect(t[1],18,125,1,8);rect(t[4],17,126,1,5)
  // Laced boots with a flared toe and separate outsole.
  shape(ink,8,200,23,198,25,212,32,219,32,226,10,226,7,222)
  shape(boot[2],10,202,22,201,23,213,30,219,29,222,10,221)
  rect(boot[0],12,203,7,12)
  for(let y=204;y<215;y+=3)rect(boot[4],12,y,9,1)
  shape(boot[3+lit],13,217,22,215,28,219,20,218,14,220)
  rect(boot[1],11,223,19,1)
  g.restore()
  // Relaxed hands and articulated sleeves.
  g.save()
  width=f?.86:1
  const hand=kit.gloves?boot:s
  shape(ink,27,110,39,110,40,127,37,136,31,135,28,131,28,125,25,128,24,124)
  shape(hand[2],29,114,37,114,38,126,36,134,31,132,30,122,26,126)
  shape(hand[4],29,115,35,116,36,124,32,121,29,122,26,125)
  for(let n=0;n<3;n++)rect(hand[0],31+n*2,126+n%2,1,6)
  shape(ink,13,41,29,46,34,52,38,72,37,79,41,87,40,109,38,116,27,116,24,104,25,87,22,72)
  shape(j[1],16,44,29,49,36,72,34,79,39,88,38,108,28,112,26,98,27,85,23,70)
  shape(j[2+lit],25,48,31,53,35,72,32,79,26,69)
  shape(j[4],26,48,31,54,33,62,29,55,24,54)
  shape(j[2+lit],28,82,37,87,38,101,29,107,28,93,34,90)
  for(const y of [73,81,95,104]){
   shape(j[0],26,y,36,y+4,30,y+4)
   shape(j[4],29,y+5,36,y+5,34,y+7)
  }
  rect(j[0],28,108,11,7);rect(j[2],29,109,9,3);rect(metal,30,110,2,1)
  if(lit){rect(ink,28,59,6,8);rect('#ad814b',29,60,4,2);rect('#7e694b',29,63,4,1)}
  g.restore()
  // Tapered field jacket, turned collar and zip pockets.
  g.save()
  width=f?.87:1
  const waist=f?16:19
  shape(ink,0,36,10,35,15,40,28,46,25,68,waist+2,88,23,103,21,110,0,110)
  shape(j[1],0,38,10,38,26,47,23,65,waist,88,21,102,0,105)
  shape(j[2+lit],1,46,13,42,24,48,21,68,waist-2,87,19,99,2,101)
  shape(j[4],12,42,25,47,22,51,20,48,9,46)
  shape(j[1],3,86,18,78,12,84,16,85,7,86)
  shape(j[4],3,87,15,85,9,88)
  shape(j[0],8,101,19,89,17,95)
  shape(j[4],10,101,19,92,18,96)
  shape(j[0],5,60,19,58,18,74,11,77,5,74)
  shape(j[3],6,62,18,60,17,73,11,75,6,73)
  rect(j[1],6,65,12,2);rect(j[4],6,61,12,2);rect(metal,11,64,2,1)
  rect(ink,0,102,21,9);rect('#473f32',0,104,20,5);rect(metal,0,104,5,5);rect(ink,0,105,3,3)
  rect(t[1],11,102,3,9)
  shape(ink,0,34,10,32,14,42,0,60)
  shape(j[4],10,34,13,42,4,53,8,41)
  shape(j[1],0,39,8,36,0,53)
  rect(j[0],0,56,1,46)
  if(lit)for(let y=56;y<101;y+=3)rect(j[5],1,y,1,1)
  // Storm flap, snaps, and a worn nametape over the breast pocket.
  rect(j[1],3,54,1,46)
  for(let y=58;y<100;y+=12){rect(j[0],2,y,2,3);rect(metal,2,y,1,1)}
  rect(j[0],6,61,13,5);rect(j[3+lit],6,61,12,3)
  rect(j[4],6,61,11,1);rect(j[1],11,66,2,8)
  rect(j[1],16,66,1,6);rect(j[4],6,68,1,5)
  if(!lit){
   rect(ink,7,55,12,4);rect('#9d9575',8,56,10,2)
   for(const x of [9,11,12,15])rect('#49473a',x,56,1,2)
  }else{
   rect(j[1],7,54,1,5);rect(metal,8,54,6,2);rect('#71654d',8,56,5,1)
   rect(j[5],16,48,6,1);rect(j[4],5,91,4,1)
  }
  rect(j[1],6,96,1,5);rect(j[4],7,98,2,2)
  if(kit.vest||!preview&&vestCapacity()){
   shape(ink,0,56,10,55,13,42,21,45,19,63,22,72,21,99,0,99)
   shape(v[2+lit],0,59,11,57,14,44,19,46,17,65,20,73,19,96,0,96)
   rect(v[0],12,51,7,6);rect(v[4],13,52,5,2)
   for(let y=65;y<82;y+=5){rect(v[0],0,y,18,3);rect(v[4],0,y,17,1);rect(v[2],7,y,2,3)}
   for(const x of [1,11]){rect(ink,x,80,10,18);rect(v[2],x+1,82,8,14);rect(v[4],x+1,82,8,4);rect(v[0],x+4,85,2,6)}
  }
  g.restore()
  g.restore()
 }
 width=1
 // Face lit from the left, with shadow under the brow and chin.
 g.save();g.translate(64,0)
 // Bare jaw pixels use skin tones only. Neck shade starts below the chin.
 shape(s[2],-6,26,6,26,7,39,0,49,-7,39)
 shape(s[3],-6,35,2,41,0,45,-5,39)
 shape(s[1],-6,33,6,33,5,38,1,39,-5,37)
 const face={
  D:s[1],d:s[2],s:s[3],l:s[4],L:s[5],b:h[0],e:ink,w:'#dfd8c8',
  m:f?shadeHex(a.skin,-.32):s[1],p:f?shadeHex(a.skin,-.18):s[2]
 }
 const features=[
  'DDdssssssssssssssssdDD',
  'DdssssllsslllllsssssdD',
  'dsssllllllllllllssssdD',
  'dsslllllllllllllssssdD',
  'dslLLLllllllllllssssdD',
  'dslLllllllllllllssssdD',
  'dsllllllllllllllssssdD',
  'dssssssssllllsssssssdD',
  'dsdbbbbbslllsbbbbbdsdD',
  'dsbsssssdllldsssssbddD',
  'dssdddddslLlsdddddsddD',
  'dseeeeeeslLlsseeeeesdD',
  'dsswweewslllsweewwsddD',
  'dslsssssslLlsssssssddD',
  'dsllLLllslLlssllsssddD',
  '.dslLlssslLldssssssdD.',
  '.dssllsssssddssssssdD.',
  '..dssssssdddddssssdD..',
  '..dssssslllllsssssdD..',
  '...dssssmmmmmsssssd...',
  '....dsssspppsssssd....',
  '.....dsslllllsssd.....',
  '......dsslllsssd......',
  '........ssssss........'
 ]
 for(const x of [-13,10]){rect(s[1],x,21,3,7);rect(s[3],x,22,2,4)}
 if(!f){
  shape(h[0],-11,21,10,21,10,31,5,37,-5,37,-11,31)
  features[8]='dsbbbbbbbsllbbbbbbbsdD'
  features[19]='...dsddmmmmmmmddssd...'
 }
 features.forEach((row,y)=>{
  for(let x=0;x<row.length;x++)if(row[x]!=='.')rect(face[row[x]],x-11,y+12,1,1)
 })
 if(!f)for(let x=-8;x<=8;x+=2)rect(s[1],x,35-Math.floor(x*x/11),1,1)
 if(!kit.helmet){
  shape(ink,-12,23,-14,14,-11,7,-5,4,1,5,5,3,11,7,14,14,12,23,9,21,6,14,-8,17,-10,24)
  shape(h[2],-11,21,-12,13,-10,8,1,6,5,5,10,8,12,14,11,21,6,13,-2,16,-1,14,-9,17)
  shape(h[4],-11,14,-8,8,4,6,-1,9,4,9,-6,13,-3,10)
  shape(h[3],-7,16,6,9,11,16,5,12,2,15,3,12)
  rect(h[4],-8,9,5,2);rect(h[5],-5,8,4,1);rect(h[2],-9,13,4,1)
  rect(h[1],6,10,2,3);rect(h[3],9,11,2,4)
  if(f){
   shape(h[1],-13,13,-10,19,-10,30,-7,39,-10,48,-15,51,-12,42,-15,35)
   shape(h[4],-12,17,-11,31,-9,39,-12,43,-11,38,-14,32)
   shape(h[1],10,17,13,12,15,33,12,40,16,47,11,45,8,37,10,30)
   shape(h[3],12,22,14,32,10,39,12,31)
   shape(h[3],-11,17,4,9,0,15,-8,20,-5,16)
  }
 }else{
  if(f){
   for(const side of [-1,1]){
    g.save();g.scale(side,1)
    shape(h[0],9,24,14,24,13,36,16,44,11,41,9,36)
    shape(h[3],10,27,13,26,11,35,14,42,10,38)
    rect(h[4],11,29,1,5)
    g.restore()
   }
  }
  shape(ink,-16,20,-15,11,-10,5,-5,2,6,2,14,8,16,19,12,22,8,18,-9,18,-12,22)
  shape(v[2],-14,17,-13,10,-7,5,5,4,12,9,14,17)
  shape(v[4],-13,15,-11,9,-5,5,4,5,-4,8,-7,15)
  rect(v[0],-14,15,28,2);rect(v[4],-12,15,18,1)
  rect(ink,-4,8,8,9);rect(v[3],-3,9,6,4);rect(metal,-2,9,3,1)
  for(const x of [-14,10]){rect(ink,x,19,4,10);rect(v[2],x+1,20,2,7)}
 }
 if(!preview&&rig().owned[3]&&fieldActive(3)){
  rect(ink,-11,19,22,7)
  for(const x of [-9,1]){rect('#34515a',x,20,8,4);rect('#8db1b5',x,20,5,1)}
 }
 g.restore()
}
