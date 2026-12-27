// Transparent, material-specific wear baked into floor art. Keep the building
// palette and grid underneath, and never consume the raid's random stream.
const finishPatterns=new Map()
function finishPattern(kind,pitch){
 const key=kind+pitch
 if(finishPatterns.has(key))return finishPatterns.get(key)
 const tile=document.createElement('canvas'),n=pitch*Math.ceil(360/pitch)
 tile.width=tile.height=n
 const g=tile.getContext('2d'),R=seeded(31471+pitch*733+kind.charCodeAt(0))
 const roll=max=>Math.floor(R()*max)
 function mark(x,y,w,h,color){
  g.fillStyle=color;g.fillRect(Math.floor(x),Math.floor(y),w,h)
 }
 const wood=kind==='wood'||kind==='pier',stone=kind==='concrete',rug=kind==='carpet'
 if(wood){
  for(let y=0;y<n;y+=8){
   for(let x=roll(64)-70;x<n;x+=72){
    mark(x,y+1,72,6,R()<.5?'#e9bd7612':'#2412181c')
    mark(x,y+1,72,1,'#f0d6a529')
    for(let j=0;j<10;j++)mark(x+roll(52),y+1+roll(6),3+roll(21),1,j%3?'#24140924':'#f1d09424')
    const u=x+10+roll(49)
    if(R()<.45){
     for(let k=-7;k<=7;k++){
      const v=Math.round(2*Math.cos(k*.22))
      mark(u+k,y+4-v,1,1,'#2d190e5e');mark(u+k,y+4+v,1,1,'#f7deaa4a')
     }
     mark(u-2,y+4,4,1,'#24191388')
    }
   }
   if(kind==='pier')mark(0,y+5,n,2,'#171e2970')
  }
 }else if(rug){
  for(let j=0;j<n;j+=2)mark(0,j,n,1,'#0a14242e')
  for(let i=0;i<n;i+=4)mark(i,0,1,n,'#cbc1a612')
 }else{
  for(let i=0;i<n;i+=pitch)for(let j=0;j<n;j+=pitch){
   mark(i+1,j+1,pitch-1,pitch-1,R()<.5?'#bacae311':'#0f18241f')
   mark(i,j,pitch,1,'#0a121e45');mark(i,j,1,pitch,'#0a121e45')
   mark(i+1,j+1,pitch-2,1,'#dadcd42a');mark(i+1,j+1,1,pitch-2,'#d2e5ea16')
   if(kind!=='steel'&&roll(stone?5:14)===0){
    const size=2+roll(4)
    for(let k=0;k<size;k++)mark(i+1,j+k+1,size-k,1,'#0f141d7c')
    mark(i+2,j+size-1,2,1,'#c6baa671')
    let u=i+size
    for(let k=0;k<pitch*.55;k++){
     if(R()<.75)u+=roll(4)-1
     mark(u,j+k,2,1,'#070f1780');mark(u,j+k+1,1,1,'#d6cdad29')
    }
   }
   if(kind==='steel'){
    for(const x of [i+3,i+pitch-5]){
     mark(x,j+3,3,3,'#10192295');mark(x,j+3,2,1,'#bec8bfaa')
    }
   }
  }
 }
 for(let k=0;k<n*n/(stone?16:rug?11:37);k++){
  mark(roll(n),roll(n),1+roll(wood?4:2),1,k%2?'#d4d5be27':'#0d121b38')
 }
 // Abrasion follows the grain on boards and forks into scratches on hard floors.
 for(let j=0;j<(wood?25:48);j++){
  const x=roll(n),y=roll(n),slope=wood?0:R()*1.4-.7
  for(let k=0;k<3;k++){
   const start=roll(7),end=start+4+roll(17)
   for(let i=start;i<end;i++)if(R()>.18)mark(x+i,y+k*2+i*slope,1,1,k===1?'#c6cec330':'#16182038')
  }
 }
 const pattern=ctx.createPattern(tile,'repeat')
 finishPatterns.set(key,pattern)
 return pattern
}

function surfaceFinish(x,y,w,h,kind,pitch=32){
 if(w<=0||h<=0)return
 const R=seeded(x*713+y*31+w),pattern=finishPattern(kind,pitch)
 ctx.save();ctx.translate(Math.round(x),Math.round(y))
 ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip()
 box(0,0,w,h,pattern)
 // Accumulated dirt near trim and in corners.
 for(let i=0;i<9;i+=3){
  const shade=['#080f1945','#09111a28','#09121a15'][i/3]
  box(i,i,w-i*2,3,shade);box(i,h-i-3,w-i*2,3,shade)
  box(i,i,3,h-i*2,shade);box(w-i-3,i,3,h-i*2,shade)
 }
 if(kind==='pier'){
  for(let v=3;v<h;v+=8)for(const u of [9,w-11]){
   box(u-2,v-1,6,3,'#29232070');box(u,v,2,2,'#131b20');box(u,v,1,1,'#bab29d')
   box(u===9?0:w-12,v-3,12,7,'#18332e48')
  }
 }else if(kind==='terminal'||kind==='concrete'){
  for(let k=0;k<w*h/43000;k++){
   const u=R()*w,v=R()*h
   if(kind==='terminal'){
    // Broken strips of ceiling light reflected in worn polish.
    for(let j=0;j<10;j++)box(u+R()*8,v+j*2,24+Math.floor(R()*49),1,j<3?'#d2edea20':'#d2edea0b')
   }else{
    for(let j=0;j<18;j++)box(u+R()*22,v+R()*15,2+Math.floor(R()*9),2,'#10121432')
   }
   rot(u,v,R()*3,()=>{
    for(let d of [-11,11])for(let j=0;j<68;j+=3){
     box(j,d+j*j*.004,3,2,'#070e1936')
     if(R()<.45)box(j,d+j*j*.004+2,3,1,'#090d172e')
    }
   })
  }
 }else if(kind==='carpet'){
  if(h>w)box(w*.34,0,Math.ceil(w*.32),h,'#baa48614')
  else box(0,h*.34,w,Math.ceil(h*.32),'#baa48614')
 }
 ctx.restore()
}
