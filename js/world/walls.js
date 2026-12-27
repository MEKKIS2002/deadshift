function wallHash(a,b){return Math.abs(Math.sin(a*12.9898+b*78.233)*43758.5453)%1}
function wall(x,y,w,h){
 if(w<=0||h<=0)return
 rect(x,y,w,h)
 let me=walls.at(-1)
 // Brick and stucco only in homes. Everything else is poured concrete or ribbed steel.
 let home=blocks.at(-1)?.kind===6&&(b=>x>=b.x-30&&x<=b.x+b.w+30&&y>=b.y-30&&y<=b.y+b.h+30)(blocks.at(-1))
 box(x-4,y-3,w+11,h+14,'#0209138c')
 // One material per building, so every wall of it matches at the corners.
 let b=blocks.at(-1),own=b&&x>=b.x-30&&x<=b.x+b.w+30&&y>=b.y-30&&y<=b.y+b.h+30
 me.home=home;me.painted=true;me.seed=own?wallHash(Math.round(b.x/97),Math.round(b.y/97)):wallHash(Math.round(x/97),Math.round(y/97))
 wallBody(x,y,w,h,home,true,me.seed)
}
// Where walls meet, repaint the junction as one piece: outlines first, then every fill,
// so no seam, cap or drop shadow of one wall is left showing across the other.
function joinWalls(list=walls.filter(w=>w.painted)){
 let pad=12
 for(let i=0;i<list.length;i++){
  let A=list[i]
  for(let j=i+1;j<list.length;j++){
   let B=list[j]
   if(B.x>A.x+A.w+2||B.x+B.w<A.x-2||B.y>A.y+A.h+2||B.y+B.h<A.y-2)continue
   let x0=Math.max(A.x,B.x)-pad,y0=Math.max(A.y,B.y)-pad,x1=Math.min(A.x+A.w,B.x+B.w)+pad,y1=Math.min(A.y+A.h,B.y+B.h)+pad
   // Where a horizontal and a vertical wall meet, fill the square where their bands
   // cross too, so outer corners have no notch.
   let H=A.w>=A.h?A:B.w>=B.h?B:null,V=A.w<A.h?A:B.w<B.h?B:null,parts=[A,B]
   if(H&&V&&H!==V){let C={x:V.x,y:H.y,w:V.w,h:H.h,home:H.home,seed:H.seed};parts.push(C);x0=Math.min(x0,C.x-2);y0=Math.min(y0,C.y-2);x1=Math.max(x1,C.x+C.w+2);y1=Math.max(y1,C.y+C.h+2)}
   ctx.save();ctx.beginPath();ctx.rect(x0,y0,x1-x0,y1-y0);ctx.clip()
   for(let q of parts)box(q.x,q.y,q.w,q.h,'#090f15')
   for(let q of parts)wallBody(q.x,q.y,q.w,q.h,q.home,false,q.seed)
   ctx.restore()
  }
 }
}
function wallBody(x,y,w,h,home,outline,seed){
 let hz=w>=h,len=Math.max(w,h)-4,th=Math.min(w,h)-5,H=wallHash
 let r=seed??H(Math.round(x/97),Math.round(y/97)),mat=home?(r<.3?0:r<.7?1:2):(r<.5?0:3)
 let base=['#434950','#4b3a34','#545148','#3c444b'][mat],hi=['#68717a','#6a5249','#767165','#6d7a84'][mat],lo=['#262b31','#2e221d','#34312b','#20262b'][mat]
 // u runs along the wall, v across its thickness.
 let P=(u,v,a,d,col)=>hz?box(x+2+u,y+2+v,a,d,col):box(x+2+v,y+2+u,d,a,col)
 if(outline)box(x,y,w,h,'#090f15')
 box(x+2,y+2,w-4,h-5,base)
 if(th>1&&len>1){
  if(mat===1){
   for(let v=0;v<th;v+=4){
    P(0,v,len,1,'#24191588')
    for(let u=(v/4%2)*5;u<len;u+=10)P(u,v,1,4,'#2a1d1877')
    for(let u=(v*7)%23;u<len;u+=23)P(u,v+1,8,3,H(u,v+x)<.5?'#5a443a40':'#3a2a2440')
   }
  }else if(mat===3){
   for(let u=0;u<len;u+=4){P(u,0,1,th,'#58636c');P(u+2,0,1,th,'#1c2227')}
   for(let u=24;u<len;u+=48)for(let v=1;v<th-1;v+=3)P(u,v,1,1,'#9aa4aa')
   for(let i=0;i<len/26;i++){let u=H(i,x+y)*len;P(u,0,2,th,'#5a3a2266');P(u+1,0,1,th,'#6a4a2a55')}
  }else if(mat===0){
   for(let u=31;u<len;u+=32)P(u,0,1,th,'#1d222877')
   for(let i=0;i<len/9;i++)P(H(i,x+y)*len,H(y,i)*th,1,1,'#22262b99')
  }else{
   for(let i=0;i<len/4;i++)P(H(i,x)*len,H(x,i+y)*th,1+(i%3===0),1,i%2?'#3e3b3488':'#6a665b55')
  }
  for(let i=0;i<len/16;i++){let u=H(x+i,y)*len,a=3+H(i,x)*12;P(u,0,a,th,'#0a0c0e2e')}
  if(H(x,y+1)<.45)for(let i=0;i<len/60;i++){let u=H(i,y+3)*len;P(u,0,2,th,'#26302455');P(u+2,0,1,th,'#1c231c44')}
  for(let i=0;i<Math.floor(len/85);i++){
   let u=H(i,y+x)*len,v=0
   while(v<th){let du=Math.round(H(u,v)*2-1);P(u,v,1,2,'#12151a');u+=du;v+=2}
  }
  // Flaked render, exposed brick courses and recessed steel fasteners.
  if(len>36&&th>=5){
   const u=Math.floor(H(x+2,y+4)*(len-24))
   if(mat===3){
    for(let j=8;j<len-5;j+=48){
     P(j,1,3,th-1,'#101b24');P(j,1,2,th-2,'#505b61')
     P(j,2,1,1,'#b5bab1');P(j,th-2,1,1,'#899698')
    }
   }else if(home||mat===1){
    for(let j=0;j<3;j++){
     const v=1+j*3
     if(v+2>th)break
     for(let k=0;k<3;k++){
      const a=u+j%2*3+k*7
      if(H(a+x,v+y)<.3)continue
      P(a,v,7,3,'#292222');P(a,v,6,2,k%2?'#784f3e':'#684636');P(a,v,4,1,'#976b51')
     }
    }
   }else{
    for(let j=0;j<14;j++){
     const v=1+Math.floor(H(x+j,y)*(th-3))
     P(u+j,v,2,2,'#272a2c');P(u+j,v+2,2,1,'#81817b')
    }
   }
  }
  if(H(y,x)<.09){let u=H(x*2,y)*Math.max(1,len-16);P(u,1,12,Math.max(1,th-2),'#4a0d0e88');P(u+3,0,1,th,'#3a0909aa');P(u+8,0,1,th,'#3a0909aa')}
 }
 if(hz){box(x+2,y+2,w-4,2,hi);box(x+2,y+h-4,w-4,1,lo)}
 else{box(x+2,y+2,w-4,2,hi);box(x+2,y+2,2,h-5,hi+'88');box(x+w-3,y+2,1,h-5,lo)}
}
function partition(x,y,len,v,exit,outer=false){
 let a=exit-48,b=exit+48
 if(v){wall(x-9,y,18,a);wall(x-9,y+b,18,len-b)}
 else{wall(x,y-9,a,18);wall(x+b,y-9,len-b,18)}
 let g={x:x+(v?0:exit),y:y+(v?exit:0),a:v?pi/2:0,outer,v}
 doors.push(g)
 rot(g.x,g.y,g.a,()=>{for(let s of [-1,1]){box(s*52-5,-11,10,22,'#14100d');box(s*52-4,-10,8,20,'#3a2e25');box(s*52-4,-10,8,1,'#5a4a3c');box(s*52-4,9,8,1,'#0d0a08')}})
}
